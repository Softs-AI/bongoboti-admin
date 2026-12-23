import RowActionMenu from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Alert,
  Button,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  formatDayTime,
  FormDialog,
  FormGrid,
  FormSection,
  IconButton,
  PageHeader,
  PasswordField,
  SelectField,
  StatStrip,
  TextField,
} from "@/Components/ui";
import { deleteModal } from "@/Components/utils/commonModal";
import { isAxiosError } from "axios";
import { ChangeEvent, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  FiEdit2,
  FiKey,
  FiLink,
  FiPlus,
  FiTrash2,
  FiTruck,
} from "react-icons/fi";
import {
  adminAddCourierApi,
  adminDeleteCourierApi,
  adminUpdateCourierApi,
  CourierPayload,
  CourierType,
  getAdminCouriersApi,
  getCarrybeeWebhookUrl,
  getRedxWebhookUrl,
  SingleCourier,
} from "@/services/courierServices";

const COURIER_TYPES: { value: CourierType; label: string }[] = [
  { value: "PATHAO", label: "Pathao" },
  { value: "STEADFAST", label: "Steadfast" },
  { value: "REDX", label: "RedX" },
  { value: "CARRYBEE", label: "Carrybee" },
];

type CourierFormState = {
  nickname: string;
  courierType: CourierType;
  apiKey: string;
  apiSecret: string;
  username: string;
  password: string;
  storeId: string;
  shopId: string;
  clientContext: string;
  webhookSecret: string;
};

const DEFAULT_FORM: CourierFormState = {
  nickname: "",
  courierType: "PATHAO",
  apiKey: "",
  apiSecret: "",
  username: "",
  password: "",
  storeId: "",
  shopId: "",
  clientContext: "",
  webhookSecret: "",
};

const getErrorMessage = (error: unknown) =>
  (isAxiosError(error) && error.response?.data?.message) ||
  (error instanceof Error && error.message) ||
  "Something went wrong. Please try again.";

const maskValue = (value?: string) => {
  if (!value) return "";
  if (value.length <= 8) return "••••••";
  return `${value.slice(0, 3)}••••${value.slice(-3)}`;
};

const courierTypeLabel = (type: CourierType) =>
  COURIER_TYPES.find((option) => option.value === type)?.label ?? type;


const CouriersPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourier, setEditingCourier] = useState<SingleCourier | null>(
    null,
  );
  const [form, setForm] = useState<CourierFormState>(DEFAULT_FORM);

  const { api, getKey } = getAdminCouriersApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const couriers = useMemo(() => data?.results ?? [], [data?.results]);

  const { mutateAsync: addCourier, isLoading: isAdding } = useMutation(
    adminAddCourierApi().api,
    {
      onSuccess: () => {
        toast.success("Courier added successfully");
        closeModal();
        refetch();
      },
      onError: (error: unknown) => toast.error(getErrorMessage(error)),
    },
  );

  const { mutateAsync: updateCourier, isLoading: isUpdating } = useMutation(
    (payload: CourierPayload) => {
      if (!editingCourier?._id) {
        throw new Error("Courier id missing");
      }
      return adminUpdateCourierApi(editingCourier._id).api(payload);
    },
    {
      onSuccess: () => {
        toast.success("Courier updated successfully");
        closeModal();
        refetch();
      },
      onError: (error: unknown) => toast.error(getErrorMessage(error)),
    },
  );

  const { mutateAsync: deleteCourier } = useMutation(
    (courierId: string) => {
      return adminDeleteCourierApi(courierId).api();
    },
    {
      onSuccess: () => {
        toast.success("Courier deleted successfully");
        refetch();
      },
      onError: (error: unknown) => toast.error(getErrorMessage(error)),
    },
  );

  const isSubmitting = isAdding || isUpdating;
  const isPathaoCourier = form.courierType === "PATHAO";
  const isRedxCourier = form.courierType === "REDX";
  const isCarrybeeCourier = form.courierType === "CARRYBEE";

  const stats = useMemo(() => {
    const pathaoCount = couriers.filter(
      (courier) => courier.courierType === "PATHAO",
    ).length;
    const steadfastCount = couriers.filter(
      (courier) => courier.courierType === "STEADFAST",
    ).length;
    const redxCount = couriers.filter(
      (courier) => courier.courierType === "REDX",
    ).length;
    const carrybeeCount = couriers.filter(
      (courier) => courier.courierType === "CARRYBEE",
    ).length;

    return {
      total: couriers.length,
      pathaoCount,
      steadfastCount,
      redxCount,
      carrybeeCount,
    };
  }, [couriers]);

  const openAddModal = () => {
    setEditingCourier(null);
    setForm(DEFAULT_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (courier: SingleCourier) => {
    setEditingCourier(courier);
    setForm({
      nickname: courier.nickname,
      courierType: courier.courierType,
      apiKey: courier.apiKey,
      apiSecret: courier.apiSecret,
      username: courier.username ?? "",
      password: courier.password ?? "",
      storeId: courier.storeId ?? "",
      shopId: courier.shopId ?? "",
      clientContext: courier.clientContext ?? "",
      webhookSecret: courier.webhookSecret ?? "",
    });
    setIsModalOpen(true);
  };

  function closeModal() {
    setIsModalOpen(false);
    setEditingCourier(null);
    setForm(DEFAULT_FORM);
  }

  const handleInputChange = (key: keyof CourierFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    // RedX needs only its API token; the backend generates the webhook
    // secret that is stored in `apiSecret`.
    if (isCarrybeeCourier && (!form.apiKey || !form.apiSecret || !form.clientContext)) {
      toast.error("Nickname, Client ID, Client Secret and Client Context are required");
      return;
    }

    if (
      !form.nickname ||
      !form.apiKey ||
      (!isRedxCourier && !form.apiSecret) ||
      !form.courierType
    ) {
      toast.error(
        isRedxCourier
          ? "Nickname and RedX API token are required"
          : "Nickname, courier type, client credentials are required",
      );
      return;
    }

    const payload: CourierPayload = {
      nickname: form.nickname,
      courierType: form.courierType,
      apiKey: form.apiKey,
      apiSecret: form.apiSecret || undefined,
      username: form.username || undefined,
      password: form.password || undefined,
      storeId: form.storeId || undefined,
      shopId: form.shopId || undefined,
      clientContext: form.clientContext || undefined,
      webhookSecret: form.webhookSecret.trim() || undefined,
    };

    if (editingCourier) {
      await updateCourier(payload);
      return;
    }

    await addCourier(payload);
  };

  const handleCopyWebhookUrl = async (courier: SingleCourier) => {
    try {
      if (courier.courierType === "CARRYBEE") {
        await navigator.clipboard.writeText(getCarrybeeWebhookUrl(courier));
        toast.success(
          "Webhook URL copied. Paste it in Carrybee → Webhook Integration, with the webhook secret.",
        );
        return;
      }
      await navigator.clipboard.writeText(getRedxWebhookUrl(courier));
      toast.success("Webhook URL copied. Paste it in RedX → Developer APIs → Webhook.");
    } catch {
      toast.error("Could not copy the webhook URL");
    }
  };

  const handleCopyWebhookSecret = async (courier: SingleCourier) => {
    try {
      await navigator.clipboard.writeText(courier.webhookSecret ?? "");
      toast.success("Webhook secret copied. Paste it in Carrybee → Webhook Integration.");
    } catch {
      toast.error("Could not copy the webhook secret");
    }
  };

  const handleDelete = (courier: SingleCourier) => {
    deleteModal("Courier", async () => {
      await deleteCourier(courier._id);
    });
  };

  const columns: Column<SingleCourier>[] = [
    {
      key: "courier",
      header: "Courier",
      sticky: "left",
      cell: (courier) => (
        <CellMain
          title={courier.nickname}
          meta={courierTypeLabel(courier.courierType)}
        />
      ),
    },
    {
      key: "apiKey",
      header: "API key",
      className: "whitespace-nowrap",
      cell: (courier) => maskValue(courier.apiKey),
    },
    {
      key: "apiSecret",
      header: "API secret",
      className: "whitespace-nowrap",
      cell: (courier) => maskValue(courier.apiSecret),
    },
    {
      key: "username",
      header: "Username",
      cell: (courier) => (
        <span className="block max-w-40 truncate" title={courier.username}>
          {courier.username || "–"}
        </span>
      ),
    },
    { key: "storeId", header: "Store ID", cell: (courier) => courier.storeId },
    {
      key: "updated",
      header: "Updated",
      className: "whitespace-nowrap",
      cell: (courier) => formatDayTime(courier.updatedAt),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      width: 92,
      cell: (courier) => (
        <div className="flex items-center justify-end gap-0.5">
          <IconButton
            label={`Edit ${courier.nickname}`}
            onClick={() => openEditModal(courier)}
          >
            <FiEdit2 className="size-3.5" />
          </IconButton>
          <RowActionMenu
            label={`More actions for ${courier.nickname}`}
            title={courier.nickname}
            groups={[
              [
                {
                  key: "webhook-url",
                  label: "Copy webhook URL",
                  icon: <FiLink />,
                  hidden: !(
                    (courier.courierType === "CARRYBEE" &&
                      courier.webhookSecret) ||
                    (courier.courierType === "REDX" &&
                      courier.apiSecret)
                  ),
                  onClick: () => handleCopyWebhookUrl(courier),
                },
                {
                  key: "webhook-secret",
                  label: "Copy webhook secret",
                  icon: <FiKey />,
                  hidden: !(
                    courier.courierType === "CARRYBEE" &&
                    courier.webhookSecret
                  ),
                  onClick: () => handleCopyWebhookSecret(courier),
                },
              ],
              [
                {
                  key: "delete",
                  label: "Delete courier",
                  icon: <FiTrash2 />,
                  danger: true,
                  onClick: () => handleDelete(courier),
                },
              ],
            ]}
          />
        </div>
      ),
    },
  ];

  const textProps = (key: keyof CourierFormState) => ({
    value: form[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      handleInputChange(key, event.target.value),
  });
  const secretProps = (key: keyof CourierFormState) => ({
    ...textProps(key),
    // Keeps the browser from offering the admin's own password.
    autoComplete: "new-password",
  });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title="Couriers"
        count={isLoading || isError ? undefined : stats.total}
        description="Accounts and credentials used to book parcels"
        actions={
          <Button
            variant="primary"
            icon={<FiPlus aria-hidden />}
            onClick={openAddModal}
          >
            Add courier
          </Button>
        }
      />

      {couriers.length ? (
        <StatStrip
          className="mb-3"
          items={[
            { key: "total", label: "Total", value: stats.total },
            { key: "pathao", label: "Pathao", value: stats.pathaoCount },
            {
              key: "steadfast",
              label: "Steadfast",
              value: stats.steadfastCount,
            },
            { key: "redx", label: "RedX", value: stats.redxCount },
            { key: "carrybee", label: "Carrybee", value: stats.carrybeeCount },
          ]}
        />
      ) : null}

      <DataTable
        fill
        label="Couriers"
        rows={couriers}
        rowKey={(courier) => courier._id}
        columns={columns}
        loading={isLoading}
        error={isError ? "Couriers could not be loaded." : undefined}
        onRetry={() => refetch()}
        minWidth={880}
        empty={
          <EmptyState
            icon={<FiTruck />}
            title="No couriers yet"
            message="Add a courier account to start booking orders."
            action={<Button onClick={openAddModal}>Add courier</Button>}
          />
        }
      />

      <FormDialog
        open={isModalOpen}
        onClose={closeModal}
        title={editingCourier ? "Edit courier" : "Add courier"}
        description="Credentials and store details used when booking parcels"
        submitLabel={editingCourier ? "Update courier" : "Add courier"}
        onSubmit={handleSubmit}
        saving={isSubmitting}
      >
        <FormSection>
          <FormGrid>
            <TextField
              label="Nickname"
              {...textProps("nickname")}
              placeholder="Primary Pathao account"
            />
            <SelectField
              label="Courier type"
              value={form.courierType}
              onChange={(event) =>
                handleInputChange("courierType", event.target.value)
              }
              options={COURIER_TYPES}
            />
            {isCarrybeeCourier ? (
              <>
                <TextField
                  label="Client ID"
                  {...textProps("apiKey")}
                  helper="Carrybee → API Credentials → Client-ID"
                />
                <PasswordField
                  label="Client secret"
                  {...secretProps("apiSecret")}
                  helper="Carrybee → API Credentials → Client-Secret"
                />
                <TextField
                  label="Client context"
                  {...textProps("clientContext")}
                  helper="Carrybee → API Credentials → Client-Context"
                />
                <TextField
                  label="Default pickup store ID"
                  {...textProps("storeId")}
                  helper="Optional. You can also pick a store when booking."
                />
                <PasswordField
                  label="Webhook secret"
                  className="sm:col-span-full"
                  {...secretProps("webhookSecret")}
                  helper={
                    editingCourier
                      ? "Leave blank to keep the current secret."
                      : "Leave blank to generate one."
                  }
                />
                <Alert className="sm:col-span-full">
                  Use your Production credentials. After saving, use “Copy webhook
                  URL” and “Copy webhook secret” in the courier’s menu and paste
                  them into Carrybee → Webhook Integration so parcel updates
                  appear on your orders. If Carrybee gives you its own secret
                  instead, paste it in the webhook secret field above.
                </Alert>
              </>
            ) : isRedxCourier ? (
              <>
                <PasswordField
                  label="API token"
                  {...secretProps("apiKey")}
                  helper="RedX → Developer APIs → Production token"
                />
                <TextField
                  label="Shop ID"
                  {...textProps("shopId")}
                  helper="RedX → My Shops. Needed for tracking links."
                />
                <TextField
                  label="Default pickup store ID"
                  className="sm:col-span-full"
                  {...textProps("storeId")}
                  helper="Optional. You can also pick a store when booking."
                />
                <Alert className="sm:col-span-full">
                  After saving, use “Copy webhook URL” in the courier’s menu and
                  paste it into RedX → Developer APIs → Webhook so parcel updates
                  appear on your orders.
                </Alert>
              </>
            ) : (
              <>
                <TextField
                  label={isPathaoCourier ? "Client ID" : "API key"}
                  {...textProps("apiKey")}
                />
                <PasswordField
                  label={isPathaoCourier ? "Client secret" : "API secret"}
                  {...secretProps("apiSecret")}
                />
                {isPathaoCourier ? (
                  <>
                    <TextField
                      label="Username"
                      {...textProps("username")}
                      helper="Optional"
                    />
                    <PasswordField
                      label="Password"
                      {...secretProps("password")}
                      helper="Optional"
                    />
                    <TextField
                      label="Store ID"
                      className="sm:col-span-full"
                      {...textProps("storeId")}
                      helper="Optional"
                    />
                  </>
                ) : null}
              </>
            )}
          </FormGrid>
        </FormSection>
      </FormDialog>
    </div>
  );
};

export default CouriersPage;
