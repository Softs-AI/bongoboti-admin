import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  InboxPerson,
  KnowledgePhoto,
  KnowledgeSummary,
  MessengerTimeline,
  MessengerConversationResponse,
  MessengerCustomerOrders,
  MessengerFilter,
  MessengerListResponse,
  MessengerOnly,
  MessengerReport,
  MessengerSettings,
  ProductKnowledge,
} from "@/Types/messengerTypes";
import axios from "axios";

const URL = `${BASE_URL_ADMIN}/messenger`;

/** First part of every inbox query key. */
export const MESSENGER_KEY = "messenger";
export const MESSENGER_SETTINGS_KEY = ["messenger-settings"];

export const listMessengerConversations = (params: { filter: MessengerFilter; only: MessengerOnly; search: string; page: number }) =>
  axios.get<MessengerListResponse>(`${URL}/conversations`, { params }).then(({ data }) => data);

export const getMessengerConversation = (id: string, before?: string) =>
  axios
    .get<MessengerConversationResponse>(`${URL}/conversations/${id}/messages`, { params: { before } })
    .then(({ data }) => data);

/** What the customer chose, ordered and was called about. `before` is the id of the oldest event so far. */
export const getMessengerTimeline = (id: string, before?: string) =>
  axios.get<MessengerTimeline>(`${URL}/conversations/${id}/timeline`, { params: { before } }).then(({ data }) => data);

export const getMessengerCustomerOrders = (id: string) =>
  axios.get<MessengerCustomerOrders>(`${URL}/conversations/${id}/orders`).then(({ data }) => data);

export const replyInMessenger = ({ id, text }: { id: string; text: string }) =>
  axios.post(`${URL}/conversations/${id}/reply`, { text });

/** Sends the order update that waits in this chat. */
export const sendOrderUpdate = (id: string) => axios.post(`${URL}/conversations/${id}/order-update`);

export const sendMessengerFile = ({ id, file }: { id: string; file: Blob }) =>
  axios.post(`${URL}/conversations/${id}/file`, file, { headers: { "Content-Type": file.type } });

/** Staff have dealt with it without writing here, e.g. by phone. */
export const settleMessengerConversation = (id: string) =>
  axios.patch(`${URL}/conversations/${id}`, { needsHuman: false });

export const setMessengerAi = ({ id, aiOn }: { id: string; aiOn: boolean }) =>
  axios.patch(`${URL}/conversations/${id}`, { aiOn });

/** `assignedTo` is an admin's id, or null for nobody. */
export const updateMessengerHandling = ({
  id,
  ...patch
}: {
  id: string;
  assignedTo?: string | null;
  urgent?: boolean;
  noFollowUps?: boolean;
}) => axios.patch(`${URL}/conversations/${id}`, patch);

/** Staff a conversation can be given to. */
export const getInboxTeam = () => axios.get<{ results: InboxPerson[] }>(`${URL}/team`).then(({ data }) => data.results);

export const addMessengerNote = ({ id, text }: { id: string; text: string }) =>
  axios.post(`${URL}/conversations/${id}/notes`, { text });

export const deleteMessengerNote = ({ id, noteId }: { id: string; noteId: string }) =>
  axios.delete(`${URL}/conversations/${id}/notes/${noteId}`);

export const markMessengerRead = (id: string) => axios.post(`${URL}/conversations/${id}/read`);

export interface AiResults {
  days: number;
  customers: number;
  /** Null when the AI answered nobody. */
  answerSeconds: number | null;
  orders: number;
  amount: number;
}

export const getAiResults = () => axios.get<AiResults>(`${URL}/results`).then(({ data }) => data);

/** Apart from MESSENGER_KEY, so a new message does not load the whole report again. */
export const MESSENGER_REPORT_KEY = "messenger-report";

export const getMessengerReport = (params: { from: string; to: string }) =>
  axios.get<MessengerReport>(`${URL}/report`, { params }).then(({ data }) => data);

/** First part of both product knowledge keys. */
export const KNOWLEDGE_KEY = "product-knowledge";

export const listProductKnowledge = () =>
  axios.get<{ results: KnowledgeSummary[] }>(`${URL}/knowledge`).then(({ data }) => data.results);

export const getProductKnowledge = (productId: string) =>
  axios.get<ProductKnowledge>(`${URL}/knowledge/${productId}`).then(({ data }) => data);

export const saveProductKnowledge = ({ productId, ...body }: { productId: string; text: string; photos: KnowledgePhoto[] }) =>
  axios.put(`${URL}/knowledge/${productId}`, body);

/** Returns the storage key. The photo counts only once it is saved with a product. */
export const uploadKnowledgePhoto = (photo: Blob) =>
  axios
    .post<{ key: string }>(`${URL}/knowledge/photo`, photo, { headers: { "Content-Type": photo.type } })
    .then(({ data }) => data.key);

export const getMessengerSettings = () =>
  axios.get<MessengerSettings>(`${URL}/settings`).then(({ data }) => data);

export const saveMessengerSettings = (
  patch: Partial<Pick<MessengerSettings, "appId" | "pageId" | "aiEnabled" | "shopFacts" | "alertEmails" | "orderUpdates">> & {
    pageToken?: string;
    appSecret?: string;
  },
) => axios.put<MessengerSettings>(`${URL}/settings`, patch).then(({ data }) => data);

/** Has Meta approve the order updates that go out later than 24 hours. */
export const allowLateOrderUpdates = () =>
  axios.post<MessengerSettings>(`${URL}/settings/late-updates`).then(({ data }) => data);

export const testMessengerEmail = () => axios.post(`${URL}/settings/test-email`);

export const testMessengerSettings = () =>
  axios.post<MessengerSettings>(`${URL}/settings/test`).then(({ data }) => data);

/** The address to enter in the Meta app. Outside /admin, because Meta has no login. */
export const MESSENGER_WEBHOOK_URL = `${String(BASE_URL_ADMIN).replace(/\/admin\/?$/, "")}/messenger/webhook`;
