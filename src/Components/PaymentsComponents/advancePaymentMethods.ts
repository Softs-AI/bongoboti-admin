export const METHOD_LABEL: Record<string, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  bank: "Bank (NPSB)",
};

/** Where to go looking for the transaction when reviewing a payment. */
export const STATEMENT_LABEL: Record<string, string> = {
  bkash: "bKash merchant",
  nagad: "Nagad merchant",
  bank: "Bank transfer",
};
