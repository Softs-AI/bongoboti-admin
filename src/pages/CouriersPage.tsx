import {
  AdminTable,
  AdminTableWrap,
  adminListPageClass,
  adminRowClass,
  adminTd,
  adminTh,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import AdminFormModal, {
  FormActions,
  FormField,
} from "@/Components/ReusableComponents/AdminFormModal";
import {
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import RowActionMenu from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  StatStrip,
  TableSkeleton,
} from "@/Components/ui";
import { deleteModal } from "@/Components/utils/commonModal";
import { useId, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  FiEdit2,
  FiEye,
  FiEyeOff,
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

const getErrorMessage = (error: any) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const maskValue = (value?: string) => {
  if (!value) return "-";
  if (value.length <= 8) return "••••••";
  return `${value.slice(0, 3)}••••${value.slice(-3)}`;
};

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

  const couriers = data?.results ?? [];

  const { mutateAsync: addCourier, isLoading: isAdding } = useMutation(
    adminAddCourierApi().api,
    {
      onSuccess: () => {
        toast.success("Courier added successfully");
        closeModal();
        refetch();
      },
      onError: (error: any) => toast.error(getErrorMessage(error)),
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
      onError: (error: any) => toast.error(getErrorMessage(error)),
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
      onError: (error: any) => toast.error(getErrorMessage(error)),
    },
  );

  const isSubmitting = isAdding || isUpdating;
  const isPathaoCourier = form.courierType === "PATHAO";
  const isRedxCourier = form.courierType === "REDX";
  const isCarrybeeCourier = form.courierType === "CARRYBEE";

  const modalTitle = useMemo(
    () => (editingCourier ? "Edit courier" : "Add courier"),
    [editingCourier],
  );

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

  return (
    <div className={`${adminListPageClass} max-lg:h-auto`}>
      <PageHeader
        title="Couriers"
        count={isLoading ? undefined : stats.total}
        description="Courier accounts, credentials and store references."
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

      {isLoading ? (
        <div className="rounded-lg border border-line bg-surface">
          <TableSkeleton />
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="Couriers could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : couriers.length ? (
        <>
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
              {
                key: "carrybee",
                label: "Carrybee",
                value: stats.carrybeeCount,
              },
            ]}
          />
          <AdminTableWrap>
            <AdminTable minWidth="min-w-[860px]">
              <thead>
                <tr>
                  <th className={adminTh}>Courier</th>
                  <th className={adminTh}>API key</th>
                  <th className={adminTh}>API secret</th>
                  <th className={adminTh}>Username</th>
                  <th className={adminTh}>Store ID</th>
                  <th className={adminTh}>Updated</th>
                  <th className={`${adminTh} w-24 text-right!`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {couriers.map((courier, index) => (
                  <tr key={courier._id} className={adminRowClass(index)}>
                    <td className={adminTd}>
                      <p className="font-medium text-gray-900">
                        {courier.nickname}
                      </p>
                      <p className="text-xs text-gray-500">
                        {COURIER_TYPES.find(
                          (type) => type.value === courier.courierType,
                        )?.label ?? courier.courierType}
                      </p>
                    </td>
                    <td className={adminTd}>{maskValue(courier.apiKey)}</td>
                    <td className={adminTd}>{maskValue(courier.apiSecret)}</td>
                    <td className={adminTd}>
                      {courier.username || (
                        <span className="text-gray-500">Not set</span>
                      )}
                    </td>
                    <td className={adminTd}>
                      {courier.storeId || (
                        <span className="text-gray-500">Not set</span>
                      )}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap`}>
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(courier.updatedAt))}
                    </td>
                    <td className={`${adminTd} text-right!`}>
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTable>
          </AdminTableWrap>
        </>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiTruck />}
            title="No couriers yet"
            message="Add a courier account to start booking orders."
            action={<Button onClick={openAddModal}>Add courier</Button>}
          />
        </div>
      )}

      <Modal showModal={isModalOpen} setShowModal={setIsModalOpen}>
        <AdminFormModal
          title={modalTitle}
          subtitle="Credentials and store details used when booking parcels."
          maxWidth="max-w-2xl"
          onClose={closeModal}
          footer={
            <FormActions
              onCancel={closeModal}
              onSave={handleSubmit}
              isSaving={isSubmitting}
              saveLabel={editingCourier ? "Update courier" : "Add courier"}
            />
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Nickname"
              value={form.nickname}
              onChange={(value) => handleInputChange("nickname", value)}
              placeholder="Primary Pathao Account"
            />
            <SelectField
              label="Courier type"
              value={form.courierType}
              onChange={(value) => handleInputChange("courierType", value)}
              options={COURIER_TYPES}
            />
            {isCarrybeeCourier ? (
              <>
                <Field
                  label="Client ID"
                  value={form.apiKey}
                  onChange={(value) => handleInputChange("apiKey", value)}
                  placeholder="Carrybee → API Credentials → Client-ID"
                />
                <SecretField
                  label="Client secret"
                  value={form.apiSecret}
                  onChange={(value) => handleInputChange("apiSecret", value)}
                  placeholder="Carrybee → API Credentials → Client-Secret"
                />
                <Field
                  label="Client context"
                  value={form.clientContext}
                  onChange={(value) => handleInputChange("clientContext", value)}
                  placeholder="Carrybee → API Credentials → Client-Context"
                />
                <Field
                  label="Default pickup store ID"
                  value={form.storeId}
                  onChange={(value) => handleInputChange("storeId", value)}
                  placeholder="Optional; you can also pick a store when booking"
                />
                <div className="md:col-span-2">
                  <SecretField
                    label="Webhook secret"
                    value={form.webhookSecret}
                    onChange={(value) => handleInputChange("webhookSecret", value)}
                    placeholder={
                      editingCourier
                        ? "Leave blank to keep the current secret"
                        : "Leave blank to generate one"
                    }
                  />
                </div>
                <p className="text-xs text-gray-500 md:col-span-2">
                  Use your Production credentials. After saving, use “Copy webhook URL” and “Copy webhook secret” in the courier’s menu and paste them into Carrybee → Webhook
                  Integration so parcel updates appear on your orders. If
                  Carrybee gives you its own secret instead, paste it in the
                  webhook secret field above.
                </p>
              </>
            ) : isRedxCourier ? (
              <>
                <SecretField
                  label="API token"
                  value={form.apiKey}
                  onChange={(value) => handleInputChange("apiKey", value)}
                  placeholder="RedX → Developer APIs → Production token"
                />
                <Field
                  label="Shop ID"
                  value={form.shopId}
                  onChange={(value) => handleInputChange("shopId", value)}
                  placeholder="RedX → My Shops; needed for tracking links"
                />
                <div className="md:col-span-2">
                  <Field
                    label="Default pickup store ID"
                    value={form.storeId}
                    onChange={(value) => handleInputChange("storeId", value)}
                    placeholder="Optional; you can also pick a store when booking"
                  />
                </div>
                <p className="text-xs text-gray-500 md:col-span-2">
                  After saving, use “Copy webhook URL” in the courier’s menu and paste
                  it into RedX → Developer APIs → Webhook so parcel updates
                  appear on your orders.
                </p>
              </>
            ) : (
              <>
                <Field
                  label={isPathaoCourier ? "Client ID" : "API key"}
                  value={form.apiKey}
                  onChange={(value) => handleInputChange("apiKey", value)}
                  placeholder={
                    isPathaoCourier ? "Pathao client id" : "Steadfast API key"
                  }
                />
                <SecretField
                  label={isPathaoCourier ? "Client secret" : "API secret"}
                  value={form.apiSecret}
                  onChange={(value) => handleInputChange("apiSecret", value)}
                  placeholder={
                    isPathaoCourier
                      ? "Pathao client secret"
                      : "Steadfast API secret"
                  }
                />
                {isPathaoCourier ? (
                  <>
                    <Field
                      label="Username"
                      value={form.username}
                      onChange={(value) => handleInputChange("username", value)}
                      placeholder="Optional username"
                    />
                    <SecretField
                      label="Password"
                      value={form.password}
                      onChange={(value) => handleInputChange("password", value)}
                      placeholder="Optional password"
                    />
                    <div className="md:col-span-2">
                      <Field
                        label="Store ID"
                        value={form.storeId}
                        onChange={(value) => handleInputChange("storeId", value)}
                        placeholder="Optional store identifier"
                      />
                    </div>
                  </>
                ) : null}
              </>
            )}
          </div>
        </AdminFormModal>
      </Modal>
    </div>
  );
};

/** A credential: hidden until the eye button is pressed. */
const SecretField = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          autoComplete="new-password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={getFieldClass(false, "pr-10 pl-3")}
        />
        <IconButton
          label={isVisible ? `Hide ${label}` : `Show ${label}`}
          onClick={() => setIsVisible(!isVisible)}
          className="absolute top-1/2 right-1 -translate-y-1/2"
        >
          {isVisible ? <FiEyeOff aria-hidden /> : <FiEye aria-hidden />}
        </IconButton>
      </div>
    </div>
  );
};

const Field = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) => {
  return (
    <FormField label={label}>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={getFieldClass(false, "px-3")}
      />
    </FormField>
  );
};

const SelectField = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: CourierType;
  onChange: (value: string) => void;
  options: { value: CourierType; label: string }[];
}) => {
  return (
    <FormField label={label}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={getFieldClass(false, "cursor-pointer px-2.5")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
};

export default CouriersPage;
