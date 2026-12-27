import { Button, IconButton } from "@/Components/ui";
import { MESSENGER_KEY, replyInMessenger, sendMessengerFile } from "@/services/messengerServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiArrowUp, FiImage, FiMic, FiSquare, FiX } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import { toJpeg } from "./mediaFiles";
import { useVoiceRecorder } from "./useVoiceRecorder";

const MAX_REPLY = 1900;
const INPUT_MAX_HEIGHT_PX = 140;

/** Text, a photo or a voice message to the customer. */
const ReplyBox = ({ id }: { id: string }) => {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [file, setFile] = useState<{ blob: Blob; url: string } | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const noteId = useId();

  const attach = (blob: Blob | null) => setFile(blob && { blob, url: URL.createObjectURL(blob) });
  useEffect(() => () => void (file && URL.revokeObjectURL(file.url)), [file]);

  const voice = useVoiceRecorder(attach, setError);

  const reply = useMutation({
    mutationFn: async (message: { text: string; file: typeof file }) => {
      if (message.file) {
        await sendMessengerFile({ id, file: message.file.blob });
        // Gone already, so a failing text does not send it twice.
        setFile((current) => (current === message.file ? null : current));
      }
      if (message.text) await replyInMessenger({ id, text: message.text });
    },
    onSuccess: (_, sent) => setText((current) => (current.trim() === sent.text ? "" : current)),
    // What was written stays. The toast is for staff who have opened another conversation.
    onError: (cause) => {
      setError(errorText(cause));
      toast.error(`Reply not sent. ${errorText(cause)}`);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] }),
  });

  const tooLong = text.length > MAX_REPLY;
  const problem = error || (tooLong ? `At most ${MAX_REPLY} characters.` : "");
  const recording = voice.seconds !== null;

  // The box grows with the text, and gets its height back after a recording.
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, INPUT_MAX_HEIGHT_PX)}px`;
  }, [text, recording]);

  const canSend = (Boolean(text.trim()) || Boolean(file)) && !tooLong && !reply.isLoading;
  const send = () => {
    if (!canSend) return;
    setError("");
    reply.mutate({ text: text.trim(), file });
  };

  const pick = (picked?: File) => {
    if (!picked) return;
    setError("");
    toJpeg(picked).then(attach, () => setError("This photo could not be opened. Try a JPG or PNG."));
  };

  if (voice.seconds !== null)
    return (
      <div className="flex items-center gap-3">
        <span aria-hidden className="size-2.5 shrink-0 animate-pulse rounded-full bg-red-600" />
        <p role="status" className="m-0 min-w-0 flex-1 text-sm text-gray-900 tabular-nums">
          Recording {Math.floor(voice.seconds / 60)}:{String(voice.seconds % 60).padStart(2, "0")}
        </p>
        <Button variant="ghost" onClick={voice.cancel}>
          Cancel
        </Button>
        <Button variant="primary" icon={<FiSquare aria-hidden />} onClick={voice.stop}>
          Stop
        </Button>
      </div>
    );

  return (
    <div className="space-y-2">
      {file ? (
        <div className="flex items-center gap-2">
          {file.blob.type.startsWith("image/") ? (
            <img src={file.url} alt="Photo to send" className="h-20 rounded-md border border-line object-contain" />
          ) : (
            <audio controls src={file.url} aria-label="Voice message to send" className="h-10 min-w-0 flex-1" />
          )}
          <IconButton label="Remove" disabled={reply.isLoading} onClick={() => attach(null)}>
            <FiX className="size-4" />
          </IconButton>
        </div>
      ) : null}
      <div
        className={`flex items-end gap-1 rounded-lg border bg-white p-1.5 shadow-control focus-within:ring-3 ${
          problem
            ? "border-red-500 focus-within:ring-red-500/12"
            : "border-field focus-within:border-brand-600 focus-within:ring-brand-600/12"
        }`}
      >
        <input
          ref={picker}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            pick(event.target.files?.[0]);
            // So Enter sends the photo too.
            input.current?.focus();
            // So the same photo can be picked again.
            event.target.value = "";
          }}
        />
        <IconButton size="md" label="Add a photo" disabled={reply.isLoading} onClick={() => picker.current?.click()}>
          <FiImage className="size-4" />
        </IconButton>
        <IconButton
          size="md"
          label="Record a voice message"
          disabled={reply.isLoading}
          onClick={() => {
            setError("");
            void voice.start();
          }}
        >
          <FiMic className="size-4" />
        </IconButton>
        <textarea
          ref={input}
          aria-label="Your reply"
          aria-invalid={Boolean(problem)}
          aria-describedby={noteId}
          placeholder="Write a reply"
          rows={1}
          value={text}
          className="min-h-9 w-full min-w-0 resize-none border-0 bg-transparent px-1 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-500"
          onChange={(event) => {
            setText(event.target.value);
            setError("");
          }}
          onKeyDown={(event) => {
            // While a Bangla keyboard is still composing, Enter only picks the word.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            // A phone keyboard has no Shift + Enter, so there Enter stays a new line.
            const onPhone = window.matchMedia("(pointer: coarse)").matches;
            if (onPhone && !event.ctrlKey && !event.metaKey) return;
            event.preventDefault();
            if (!event.repeat) send();
          }}
        />
        <Button
          variant="primary"
          aria-label="Send reply"
          loading={reply.isLoading}
          disabled={!canSend}
          onClick={send}
          className="!px-2.5"
        >
          <FiArrowUp aria-hidden className="size-4" />
        </Button>
      </div>
      <p id={noteId} role={problem ? "alert" : undefined} className={`m-0 text-xs ${problem ? "text-red-700" : "text-gray-500 pointer-coarse:hidden"}`}>
        {problem || "Enter sends the reply. Shift + Enter starts a new line."}
      </p>
    </div>
  );
};

export default ReplyBox;
