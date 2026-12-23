import { Button, IconButton, Skeleton } from "@/Components/ui";
import type { UseAssistantChat } from "@/hooks/useAssistantChat";
import { uploadAssistantImage } from "@/services/assistantServices";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { FiArrowUp, FiImage, FiX } from "react-icons/fi";
import {
  COUNTER_THRESHOLD,
  EXAMPLE_PROMPTS,
  MAX_IMAGE_KEYS,
  MAX_MESSAGE_CHARS,
  validateMessage,
} from "./assistantHelpers";
import AssistantMessage from "./AssistantMessage";

/** Largest picture accepted, so an upload does not hang on a huge file. */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const INPUT_MAX_HEIGHT_PX = 140;
const COLUMN = "mx-auto w-full max-w-3xl";

interface Attachment {
  id: string;
  preview: string;
  status: "uploading" | "ready" | "error";
  key?: string;
}

let attachmentCounter = 0;

interface AssistantChatBodyProps {
  chat: UseAssistantChat;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onNavigate: (path: string) => void;
  /** The admin's own buttons for an empty chat; without any, the standard ones show. */
  starters?: string[];
  /** When false, Enter starts a new line and Ctrl or Cmd + Enter sends. */
  enterSends?: boolean;
}

/** The conversation and the message box. The chat's own state lives in `chat`. */
export default function AssistantChatBody({
  chat,
  inputRef,
  onNavigate,
  starters = [],
  enterSends = true,
}: AssistantChatBodyProps) {
  const { messages, sending, loading, loadError, loadSession } = chat;
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const attachmentsRef = useRef<Attachment[]>([]);
  attachmentsRef.current = attachments;
  const inputId = useId();

  // Free the thumbnails of photos that were never sent.
  useEffect(
    () => () => {
      for (const a of attachmentsRef.current) URL.revokeObjectURL(a.preview);
    },
    [],
  );

  // Keep the newest message in view. A reply taller than the screen (a list of
  // cards) is read from its start, so stop at the question above it.
  const scrolledRef = useRef(false);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let top = el.scrollHeight;
    if (scrolledRef.current && !sending && messages[messages.length - 1]?.role === "assistant") {
      const asked = [...el.querySelectorAll<HTMLElement>("[data-chat-entry='user']")].pop();
      if (asked) {
        const start =
          asked.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 12;
        top = Math.min(top, start);
      }
    }
    el.scrollTo({ top });
    if (!loading) scrolledRef.current = true;
  }, [messages, sending, loading]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, INPUT_MAX_HEIGHT_PX)}px`;
  }, [input, inputRef]);

  const addFiles = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (fileRef.current) fileRef.current.value = "";
    const room = MAX_IMAGE_KEYS - attachmentsRef.current.length;
    const notices = new Set<string>();
    const accepted = files.filter((file) => {
      if (!file.type.startsWith("image/")) notices.add(`${file.name} is not a picture.`);
      else if (file.size > MAX_IMAGE_BYTES) notices.add(`${file.name} is larger than 10 MB.`);
      else return true;
      return false;
    });
    if (accepted.length > room) notices.add(`You can attach up to ${MAX_IMAGE_KEYS} pictures.`);
    setNotice([...notices].join(" "));

    for (const file of accepted.slice(0, room)) {
      const id = `att${attachmentCounter++}`;
      const update = (change: Partial<Attachment>) =>
        setAttachments((prev) => prev.map((a) => (a.id === id ? { ...a, ...change } : a)));
      setAttachments((prev) => [
        ...prev,
        { id, preview: URL.createObjectURL(file), status: "uploading" },
      ]);
      uploadAssistantImage(file)
        .then((key) => update({ status: "ready", key }))
        .catch(() => update({ status: "error" }));
    }
  };

  const removeAttachment = (id: string) => {
    const target = attachmentsRef.current.find((a) => a.id === id);
    if (target) URL.revokeObjectURL(target.preview);
    setAttachments((prev) => prev.filter((a) => a.id !== id));
    setNotice("");
  };

  const uploadFailed = attachments.some((a) => a.status === "error");
  const canSend =
    !sending &&
    !loading &&
    attachments.every((a) => a.status === "ready") &&
    validateMessage(input) === null;

  const submit = () => {
    if (!canSend) return;
    // The thumbnails now belong to the sent message.
    void chat.send(
      input,
      attachments.flatMap((a) => (a.key ? [a.key] : [])),
      attachments.map((a) => a.preview),
    );
    setInput("");
    setAttachments([]);
    setNotice("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter that confirms a Bangla/IME composition must not send.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!enterSends && !event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    submit();
  };

  const restore = (text: string) => {
    if (text && input.trim() === "") setInput(text);
    inputRef.current?.focus();
  };

  const isEmpty = messages.length === 0 && !loading && !sending && !loadError;
  const overLimit = input.length > MAX_MESSAGE_CHARS;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        role="log"
        aria-label="Conversation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6"
      >
        <div className={`${COLUMN} space-y-6`}>
          {loading && messages.length === 0 ? (
            <div aria-label="Loading your chat" className="space-y-3">
              <Skeleton className="ml-auto h-10 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : null}

          {loadError ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {loadError}
              <Button size="sm" onClick={() => void loadSession(true)}>
                Try again
              </Button>
            </div>
          ) : null}

          {isEmpty ? (
            <div className="pt-[8vh]">
              <h2 className="m-0 text-lg font-semibold text-gray-900">কী করতে হবে বলুন</h2>
              <p className="mt-1 mb-5 max-w-xl text-sm text-gray-600">
                অর্ডার, প্রোডাক্ট, কাস্টমার বা বিক্রির খবর জিজ্ঞেস করুন, অথবা কোনো কাজ করে দিতে
                বলুন। কিছু বদলানোর আগে দালাল সবসময় আপনার হ্যাঁ চাইবে।
              </p>
              <div className="grid gap-2 @2xl:grid-cols-2">
                {(starters.length ? starters : EXAMPLE_PROMPTS).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setInput(prompt);
                      inputRef.current?.focus();
                    }}
                    className="rounded-lg border border-line bg-surface px-4 py-3 text-left text-sm text-gray-800 transition-colors duration-150 hover:border-gray-400"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((entry, index) => (
            <AssistantMessage
              key={entry.id}
              entry={entry}
              busy={sending}
              latest={index === messages.length - 1}
              onRetry={(id) => void chat.retry(id)}
              onRefresh={(id) => void chat.refresh(id).then(restore)}
              onDiscard={(id) => restore(chat.discard(id))}
              onAsk={(prompt) => void chat.send(prompt)}
              onNavigate={onNavigate}
              onAnswerAction={chat.answerAction}
            />
          ))}

          {sending ? (
            <p role="status" className="m-0 flex items-center gap-2 text-sm text-gray-500">
              <span
                aria-hidden
                className="size-3.5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600"
              />
              দালাল কাজ করছে…
            </p>
          ) : null}
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-surface px-4 py-3">
        <div className={COLUMN}>
          {attachments.length > 0 ? (
            <ul className="m-0 mb-2 flex list-none flex-wrap gap-2 p-0">
              {attachments.map((a) => (
                <li key={a.id} className="relative mb-0">
                  <img
                    src={a.preview}
                    alt="Attached"
                    className={`size-14 rounded-md border object-cover ${
                      a.status === "error" ? "border-red-600" : "border-line"
                    } ${a.status === "uploading" ? "opacity-50" : ""}`}
                  />
                  <button
                    type="button"
                    aria-label="Remove picture"
                    onClick={() => removeAttachment(a.id)}
                    className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-gray-800 text-white hover:bg-gray-900"
                  >
                    <FiX aria-hidden className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {notice || uploadFailed ? (
            <p role="status" className="m-0 mb-2 text-xs text-red-700">
              {notice || "A picture failed to upload. Remove it to send."}
            </p>
          ) : null}

          <label htmlFor={inputId} className="sr-only">
            Message to Dalal
          </label>
          <div
            className={`flex items-end gap-1 rounded-lg border bg-white p-1.5 shadow-control focus-within:border-brand-600 focus-within:ring-3 focus-within:ring-brand-600/12 ${
              overLimit ? "border-red-600" : "border-field"
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              tabIndex={-1}
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <IconButton
              size="md"
              label="Attach pictures"
              disabled={sending || attachments.length >= MAX_IMAGE_KEYS}
              onClick={() => fileRef.current?.click()}
            >
              <FiImage className="size-4" />
            </IconButton>
            <textarea
              id={inputId}
              ref={inputRef}
              value={input}
              rows={1}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="বাংলা, Banglish বা English এ লিখুন"
              className="min-h-9 w-full resize-none border-0 bg-transparent px-1 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-500"
            />
            <Button
              variant="primary"
              aria-label="Send message"
              disabled={!canSend}
              onClick={submit}
              className="!px-2.5"
            >
              <FiArrowUp aria-hidden className="size-4" />
            </Button>
          </div>
          <p className="m-0 mt-1.5 flex justify-between gap-3 text-xs text-gray-500">
            <span>দালাল ভুল করতে পারে, দরকারি তথ্য মিলিয়ে নিন।</span>
            {input.length >= COUNTER_THRESHOLD ? (
              <span className={`tabular-nums ${overLimit ? "text-red-700" : ""}`}>
                {input.length}/{MAX_MESSAGE_CHARS}
              </span>
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}
