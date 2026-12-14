import {
  AdminTable,
  AdminTableWrap,
  adminListPageClass,
  adminRowClass,
  adminTd,
  adminTh,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "@/Components/utils/commonModal";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { BiPlus } from "react-icons/bi";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiEdit } from "react-icons/fi";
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
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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
    () => (editingCourier ? "Edit Courier" : "Add Courier"),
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

  if (isLoading) {
    return (
      <div className={`${adminListPageClass} items-center justify-center`}>
        <SpinnerLoader />
      </div>
    );
  }

  return (
    <div className={adminListPageClass}>
      <div className="mb-2 flex w-full shrink-0 flex-wrap items-center gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-sm font-bold tracking-tight text-slate-900">
              Couriers
            </h1>
            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200">
              {stats.total}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Courier integrations, credentials and store references
          </p>
        </div>
        <div className="min-w-0 flex-1" />
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#10204b] px-3 text-xs font-semibold text-white hover:bg-[#162a5f]"
        >
          <BiPlus className="text-sm" />
          Add Courier
        </button>
      </div>

      <div className="mb-2 grid shrink-0 grid-cols-2 gap-2 lg:grid-cols-5">
        {[
          { label: "Total", value: stats.total },
          { label: "Pathao", value: stats.pathaoCount },
          { label: "Steadfast", value: stats.steadfastCount },
          { label: "RedX", value: stats.redxCount },
          { label: "Carrybee", value: stats.carrybeeCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2"
          >
            <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              {item.label}
            </p>
            <p className="text-sm font-bold tabular-nums text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {couriers.length ? (
        <AdminTableWrap>
          <AdminTable minWidth="min-w-[980px]">
            <thead>
              <tr>
                <th className={adminTh}>Nickname</th>
                <th className={adminTh}>Type</th>
                <th className={adminTh}>API Key</th>
                <th className={adminTh}>API Secret</th>
                <th className={adminTh}>Username</th>
                <th className={adminTh}>Store ID</th>
                <th className={adminTh}>Updated</th>
                <th className={adminTh}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {couriers.map((courier, index) => (
                <tr key={courier._id} className={adminRowClass(index)}>
                  <td className={`${adminTd} font-semibold`}>
                    {courier.nickname}
                  </td>
                  <td className={adminTd}>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        courier.courierType === "PATHAO"
                          ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
                          : courier.courierType === "STEADFAST"
                            ? "bg-violet-50 text-violet-700 ring-1 ring-violet-200"
                            : courier.courierType === "CARRYBEE"
                              ? "bg-yellow-50 text-yellow-800 ring-1 ring-yellow-300"
                              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      {courier.courierType}
                    </span>
                  </td>
                  <td className={`${adminTd} font-mono text-[11px]`}>
                    {maskValue(courier.apiKey)}
                  </td>
                  <td className={`${adminTd} font-mono text-[11px]`}>
                    {maskValue(courier.apiSecret)}
                  </td>
                  <td className={adminTd}>{courier.username || "—"}</td>
                  <td className={adminTd}>{courier.storeId || "—"}</td>
                  <td className={adminTd}>
                    {new Intl.DateTimeFormat("en-US", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(courier.updatedAt))}
                  </td>
                  <td className={adminTd}>
                    <div className="flex items-center justify-center gap-1">
                      {courier.courierType === "CARRYBEE" && courier.webhookSecret ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopyWebhookUrl(courier)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                            title="Copy the Carrybee webhook URL"
                          >
                            Webhook URL
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyWebhookSecret(courier)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                            title="Copy the Carrybee webhook secret"
                          >
                            Secret
                          </button>
                        </>
                      ) : null}
                      {courier.courierType === "REDX" && courier.apiSecret ? (
                        <button
                          type="button"
                          onClick={() => handleCopyWebhookUrl(courier)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                          title="Copy the RedX webhook URL"
                        >
                          Webhook URL
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => openEditModal(courier)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                        aria-label="Edit courier"
                      >
                        <FiEdit className="text-sm" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(courier)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        aria-label="Delete courier"
                      >
                        <FaRegTrashAlt className="text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </AdminTableWrap>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white text-center">
          <p className="text-sm font-semibold text-slate-700">
            No couriers found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add your first courier integration to start booking orders.
          </p>
        </div>
      )}

      <Modal showModal={isModalOpen} setShowModal={setIsModalOpen}>
        <div className="w-[min(94vw,860px)] rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">{modalTitle}</h3>
            <p className="text-[11px] text-slate-500">
              Configure credentials and store details for courier operations
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Nickname"
              value={form.nickname}
              onChange={(value) => handleInputChange("nickname", value)}
              placeholder="Primary Pathao Account"
            />
            <SelectField
              label="Courier Type"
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
                <Field
                  label="Client Secret"
                  value={form.apiSecret}
                  onChange={(value) => handleInputChange("apiSecret", value)}
                  placeholder="Carrybee → API Credentials → Client-Secret"
                />
                <Field
                  label="Client Context"
                  value={form.clientContext}
                  onChange={(value) => handleInputChange("clientContext", value)}
                  placeholder="Carrybee → API Credentials → Client-Context"
                />
                <Field
                  label="Default Pickup Store ID"
                  value={form.storeId}
                  onChange={(value) => handleInputChange("storeId", value)}
                  placeholder="Optional; you can also pick a store when booking"
                />
                <div className="md:col-span-2">
                  <Field
                    label="Webhook Secret"
                    value={form.webhookSecret}
                    onChange={(value) => handleInputChange("webhookSecret", value)}
                    placeholder={
                      editingCourier
                        ? "Leave blank to keep the current secret"
                        : "Leave blank to generate one"
                    }
                  />
                </div>
                <p className="text-[11px] text-slate-500 md:col-span-2">
                  Use your Production credentials. After saving, copy “Webhook
                  URL” and “Secret” from the courier list into Carrybee → Webhook
                  Integration so parcel updates appear on your orders. If
                  Carrybee gives you its own secret instead, paste it in the
                  Webhook Secret field above.
                </p>
              </>
            ) : isRedxCourier ? (
              <>
                <Field
                  label="API Token"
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
                    label="Default Pickup Store ID"
                    value={form.storeId}
                    onChange={(value) => handleInputChange("storeId", value)}
                    placeholder="Optional; you can also pick a store when booking"
                  />
                </div>
                <p className="text-[11px] text-slate-500 md:col-span-2">
                  After saving, use “Webhook URL” in the courier list and paste
                  it into RedX → Developer APIs → Webhook so parcel updates
                  appear on your orders.
                </p>
              </>
            ) : (
              <>
                <Field
                  label={isPathaoCourier ? "Client ID" : "API Key"}
                  value={form.apiKey}
                  onChange={(value) => handleInputChange("apiKey", value)}
                  placeholder={
                    isPathaoCourier ? "Pathao client id" : "Steadfast API key"
                  }
                />
                <Field
                  label={isPathaoCourier ? "Client Secret" : "API Secret"}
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
                    <Field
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

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="inline-flex h-9 items-center rounded-lg bg-[#10204b] px-3 text-xs font-semibold text-white hover:bg-[#162a5f] disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : editingCourier
                  ? "Update Courier"
                  : "Add Courier"}
            </button>
          </div>
        </div>
      </Modal>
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
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
      />
    </label>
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
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default CouriersPage;
