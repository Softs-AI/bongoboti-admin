const ACTIVE = ["STARTING", "PENDING", "DIALING", "RINGING", "ANSWERED", "WAITING_FOR_INPUT"];
const LOST_AFTER_MS = 20 * 60 * 1000;

export interface CallableOrder {
  _id: string;
  name?: string;
  phoneNumber: string;
  totalAmount?: number;
  confirmationCall?: { ref?: string; status?: string; reason?: string; at?: string; attempts?: number; auto?: boolean };
}

export const isBeingCalled = ({ confirmationCall: call }: Pick<CallableOrder, "confirmationCall">) =>
  Boolean(call?.ref) &&
  ACTIVE.includes(call?.status ?? "") &&
  Date.now() - new Date(call?.at ?? 0).getTime() < LOST_AFTER_MS;
