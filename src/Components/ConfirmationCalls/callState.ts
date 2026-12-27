const STAGES: Record<string, string> = {
  STARTING: "Preparing the call",
  PENDING: "Preparing the call",
  DIALING: "Dialling",
  RINGING: "Ringing",
  ANSWERED: "On the call",
  WAITING_FOR_INPUT: "On the call",
};
const MINUTE = 60 * 1000;
/** The server's own limits (calls/rules.ts): past them, a call that got no further is lost. */
const lostAfter = (status: string) => (status === "STARTING" ? 2 : status === "PENDING" ? 20 : 6) * MINUTE;

export interface CallableOrder {
  _id: string;
  name?: string;
  phoneNumber: string;
  totalAmount?: number;
  confirmationCall?: { ref?: string; status?: string; reason?: string; at?: string; attempts?: number; auto?: boolean };
}

export const isBeingCalled = ({ confirmationCall: call }: Pick<CallableOrder, "confirmationCall">) =>
  Boolean(call?.ref) &&
  Boolean(STAGES[call?.status ?? ""]) &&
  Date.now() - new Date(call?.at ?? 0).getTime() < lostAfter(call?.status ?? "");

/** How far a call that has no result yet has come. */
export const stageOf = (status = "") => STAGES[status];
