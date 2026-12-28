import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

const URL = `${BASE_URL_ADMIN}/automations`;

/** First part of every automation query key. */
export const AUTOMATION_KEY = "automations";

export type AutomationTrigger =
  | "order_new"
  | "order_status"
  | "draft_left"
  | "chat_quiet"
  | "case_waiting"
  | "back_in_stock"
  | "low_stock";
export type AutomationAction = "notify" | "messenger" | "sms";

export interface AutomationCondition {
  field: "total" | "district" | "payment";
  op: "gte" | "lte" | "is" | "not";
  value: string;
}

/** What staff fill in; see the backend's automation/rules.ts. */
export interface AutomationInput {
  name: string;
  trigger: AutomationTrigger;
  status: string;
  threshold: number;
  conditions: AutomationCondition[];
  delayMinutes: number;
  action: AutomationAction;
  text: string;
  byEmail: boolean;
  dailyLimit: number;
}

export type RunStatus = "waiting" | "done" | "skipped" | "failed";

export interface AutomationRule extends AutomationInput {
  _id: string;
  enabled: boolean;
  updatedBy: string;
  updatedAt: string;
  last30Days: Record<RunStatus, number>;
  lastDoneAt: string | null;
}

export interface AutomationRun {
  _id: string;
  ruleName: string;
  label: string;
  kind: "order" | "draft" | "conversation" | "product";
  id: string;
  conversationId?: string;
  status: RunStatus;
  /** Why it was skipped or failed, or what it waits for. */
  note: string;
  attempts: number;
  at: string;
}

export const listAutomations = () =>
  axios.get<{ results: AutomationRule[]; smsReady: boolean }>(URL).then(({ data }) => data);

export const saveAutomation = ({ id, input }: { id?: string; input: AutomationInput }) =>
  id ? axios.put(`${URL}/${id}`, input) : axios.post(URL, input);

export const switchAutomation = ({ id, enabled }: { id: string; enabled: boolean }) => axios.patch(`${URL}/${id}`, { enabled });

export const deleteAutomation = (id: string) => axios.delete(`${URL}/${id}`);

/** What the rule would have found in the last week. Sends nothing. `count` is null when that cannot be told. */
export const previewAutomation = (input: AutomationInput) =>
  axios.post<{ count: number | null; examples: { label: string; text: string }[] }>(`${URL}/preview`, input).then(({ data }) => data);

export const listAutomationRuns = (params: { status: string; rule: string; page: number }) =>
  axios.get<{ results: AutomationRun[]; totalCount: number; totalPage: number }>(`${URL}/runs`, { params }).then(({ data }) => data);

export interface OptOut {
  _id: string;
  phone: string;
  by: string;
  createdAt: string;
}

export const listOptOuts = () => axios.get<{ results: OptOut[] }>(`${URL}/opt-outs`).then(({ data }) => data.results);
export const addOptOut = (phone: string) => axios.post(`${URL}/opt-outs`, { phone });
export const removeOptOut = (id: string) => axios.delete(`${URL}/opt-outs/${id}`);
