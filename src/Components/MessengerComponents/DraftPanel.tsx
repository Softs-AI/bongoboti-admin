import { Button, formatTaka } from "@/Components/ui";
import { MESSENGER_KEY } from "@/services/messengerServices";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import ConfirmationCall from "../ConfirmationCalls/ConfirmationCall";
import { estimateIncompleteTotal } from "../IncompleteOrdersComponents/incompleteOrderUtils";
import ProcessIncompleteOrderModal from "../IncompleteOrdersComponents/ProcessIncompleteOrderModal";

/** What the AI collected. It becomes an order only through "Process order". */
const DraftPanel = ({ draft }: { draft: SingleIncompleteOrderDetails }) => {
  const queryClient = useQueryClient();
  const [processing, setProcessing] = useState(false);
  const note = draft.notes?.map((n) => n.message).filter(Boolean).join(" · ");

  return (
    <div className="shrink-0 border-b border-line bg-surface px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 text-ui text-gray-700">
          <p className="m-0 font-semibold text-gray-900">
            Order draft · {formatTaka(estimateIncompleteTotal(draft))} before delivery
          </p>
          <p className="m-0 break-words">
            {draft.name}, {draft.phoneNumber}, {draft.deliveryAddress || "no address yet"}
          </p>
          <p className="m-0 break-words">
            {draft.products
              .map((line) => `${line.quantity} × ${line.productDetails?.name ?? "Deleted product"}`)
              .join(", ")}
          </p>
          {note ? <p className="m-0 break-words text-gray-500">{note}</p> : null}
          <ConfirmationCall order={draft} isPending={draft.status === "Pending"} className="mt-1.5" />
        </div>
        <Button variant="primary" size="sm" onClick={() => setProcessing(true)}>
          Process order
        </Button>
      </div>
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
