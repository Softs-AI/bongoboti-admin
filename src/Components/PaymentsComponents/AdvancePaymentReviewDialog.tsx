import { ConfirmDialog, DescriptionList, formatTaka, TextField } from "@/Components/ui";
import { SingleAdvancePayment } from "@/services/adminAdvancePaymentsServices";
import { useState } from "react";
import { METHOD_LABEL, STATEMENT_LABEL } from "./advancePaymentMethods";

export interface PaymentReview {
  payment: SingleAdvancePayment;
  decision: "confirmed" | "rejected";
}

/** Confirms a reported payment (note optional) or rejects it (reason required). */
const AdvancePaymentReviewDialog = ({
  review: { payment, decision },
  onClose,
  onSubmit,
}: {
  review: PaymentReview;
  onClose: () => void;
  onSubmit: (note: string) => void;
}) => {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const isReject = decision === "rejected";

  const submit = () => {
    if (isReject && !note.trim()) {
      setError("Please give a reason");
      return;
    }
    onSubmit(note);
  };

  return (
    <ConfirmDialog
      open
      danger={isReject}
      onClose={onClose}
      onConfirm={submit}
      title={isReject ? "Reject this payment?" : "Confirm this payment?"}
      description={
        !isReject
          ? `Check this transaction in your ${
              STATEMENT_LABEL[payment.paymentMethod] ?? "account"
            } statement first. Confirming adds ${formatTaka(payment.amount, 2)} to the order's paid amount.`
          : payment.status === "confirmed"
            ? `This payment is currently confirmed. Rejecting it removes ${formatTaka(payment.amount, 2)} from the order's paid amount.`
            : "Tell the customer why, so support can explain it if they call."
      }
      confirmLabel={isReject ? "Reject payment" : "Confirm payment"}
    >
      <DescriptionList
        layout="inline"
        items={[
          { label: "Transaction ID", value: payment.transactionId },
          { label: "Amount", value: formatTaka(payment.amount, 2) },
          {
            label: "From",
            value: `${payment.accountNumber} (${
              METHOD_LABEL[payment.paymentMethod] ?? payment.paymentMethod
            })`,
          },
          { label: "Order", value: payment.orderId },
        ]}
      />
      <TextField
        className="mt-4"
        label={isReject ? "Reason" : "Note (optional)"}
        placeholder={
          isReject ? "e.g. TrxID not found in statement" : undefined
        }
        value={note}
        error={error}
        onChange={(event) => {
          setNote(event.target.value);
          setError("");
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
        }}
      />
    </ConfirmDialog>
  );
};

export default AdvancePaymentReviewDialog;
