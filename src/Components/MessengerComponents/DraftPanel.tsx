import { Button, formatTaka } from "@/Components/ui";
import { MESSENGER_KEY } from "@/services/messengerServices";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { FiChevronDown, FiShoppingBag } from "react-icons/fi";
import ConfirmationCall from "../ConfirmationCalls/ConfirmationCall";
import { estimateIncompleteTotal } from "../IncompleteOrdersComponents/incompleteOrderUtils";
import ProcessIncompleteOrderModal from "../IncompleteOrdersComponents/ProcessIncompleteOrderModal";
import { imageUrl } from "./messengerUtils";

/** What the AI collected. It becomes an order only through "Process order". */
const DraftPanel = ({ draft }: { draft: SingleIncompleteOrderDetails }) => {
  const queryClient = useQueryClient();
  const [processing, setProcessing] = useState(false);
  /** Only matters on a narrow panel, where the details start closed. */
  const [open, setOpen] = useState(false);
  const note = draft.notes?.map((n) => n.message).filter(Boolean).join(" · ");
  const items = draft.products
    .map((line) => `${line.quantity} × ${line.productDetails?.name ?? "Deleted product"}`)
    .join(", ");
  const contact = [draft.name, draft.phoneNumber, draft.deliveryAddress || "no address yet"].filter(Boolean).join(" · ");
  const picture = draft.products.find((line) => line.productDetails?.mainImageUrl)?.productDetails.mainImageUrl;

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 border-b border-line bg-surface px-3 py-2.5 @3xl:gap-x-4 @3xl:px-5 @3xl:py-3">
      {picture ? (
        <img
          src={imageUrl(picture)}
          alt=""
          className="size-11 shrink-0 rounded-md bg-gray-100 object-cover @3xl:size-14"
        />
      ) : (
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-md bg-gray-100 text-gray-500 @3xl:size-14"
        >
          <FiShoppingBag className="size-4" />
        </span>
      )}
      <div className="relative min-w-0 flex-1 text-xs text-gray-500">
        <p className="m-0 flex items-baseline gap-x-2 text-sm font-semibold whitespace-nowrap text-gray-900">
          <span className="@max-md:hidden">Order draft</span>
          <span className="@md:hidden">Draft</span>
          <span className="text-brand-600 tabular-nums">{formatTaka(estimateIncompleteTotal(draft))}</span>
          <span className="text-xs font-normal text-gray-500 @max-3xl:hidden">before delivery</span>
          <FiChevronDown
            aria-hidden
            className={`size-4 shrink-0 self-center text-gray-500 transition-transform duration-150 @3xl:hidden ${open ? "rotate-180" : ""}`}
          />
        </p>
        <p className={`m-0 mt-0.5 text-ui text-gray-700 @3xl:whitespace-normal ${open ? "wrap-anywhere" : "truncate"}`}>{items}</p>
        <p className="m-0 mt-0.5 wrap-anywhere @max-3xl:hidden">{contact}</p>
        {note ? <p className="m-0 mt-0.5 wrap-anywhere @max-3xl:hidden">{note}</p> : null}
        <button
          type="button"
          aria-label="Order draft details"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="absolute inset-0 rounded-sm @3xl:hidden"
        />
      </div>
      <ConfirmationCall order={draft} isPending={draft.status === "Pending"} className="@max-3xl:hidden" />
      <Button variant="primary" size="sm" onClick={() => setProcessing(true)}>
        Process order
      </Button>
      {open ? (
        <div className="mt-2.5 w-full border-t border-line pt-2.5 text-ui text-gray-700 @3xl:hidden">
          <p className="m-0 wrap-anywhere">{contact}</p>
          {note ? <p className="m-0 mt-0.5 text-xs wrap-anywhere text-gray-500">{note}</p> : null}
          <ConfirmationCall order={draft} isPending={draft.status === "Pending"} className="mt-1 -ml-2.5" />
        </div>
      ) : null}
      {processing ? (
        <ProcessIncompleteOrderModal
          title="Process Messenger order"
          createdFrom="messenger"
          selectedOrderForProcess={draft}
          handleClose={() => {
            setProcessing(false);
            void queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] });
          }}
        />
      ) : null}
    </div>
  );
};

export default DraftPanel;
