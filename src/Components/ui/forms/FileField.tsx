import { DragEvent, useEffect, useRef, useState } from "react";
import { FiFile, FiImage, FiUpload } from "react-icons/fi";
import { Button } from "../Button";
import { Field, FieldProps } from "./Field";

export interface FileFieldProps extends Omit<FieldProps, "size"> {
  /** The picked file, or the full URL of one that is already saved. */
  value?: File | string | null;
  /** Saved file shown while `value` is empty; it can only be replaced. */
  savedUrl?: string;
  /** The picked file, or null after "Remove". The caller uploads it. */
  onChange?: (file: File | null) => void;
  /** Takes several files at once and hands them over; shows no preview. */
  onFiles?: (files: File[]) => void;
  kind?: "image" | "video" | "file";
  /** Defaults to every file of the `kind`. */
  accept?: string;
  /** Shape of the box, e.g. "aspect-square" or "aspect-[3/1]". */
  previewClass?: string;
  /** How the picture fills the box. */
  fit?: "contain" | "cover";
  prompt?: string;
  disabled?: boolean;
  /** Blocks the field and shows a spinner while the caller uploads. */
  loading?: boolean;
  "aria-label"?: string;
}

const NOUNS = { image: "an image", video: "a video", file: "a file" };
const PLURALS = { image: "images", video: "videos", file: "files" };

/** Same rules as the browser's own `accept`, for files that are dropped. */
const isAccepted = (file: File, accept?: string) =>
  !accept ||
  accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });

/** Click or drop, with a preview. It never uploads by itself. */
export const FileField = ({
  value,
  savedUrl,
  onChange,
  onFiles,
  kind = "image",
  accept = kind === "file" ? undefined : `${kind}/*`,
  previewClass = "aspect-video",
  fit = "contain",
  prompt,
  disabled = false,
  loading = false,
  "aria-label": ariaLabel,
  error,
  ...field
}: FileFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [objectUrl, setObjectUrl] = useState("");
  const [failedSource, setFailedSource] = useState("");
  const file = value instanceof File ? value : null;
  const blocked = disabled || loading;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setObjectUrl("");
    };
  }, [file]);

  const source = file ? objectUrl : (value as string) || savedUrl || "";
  const hasFile = Boolean(file || source);
  const name = typeof field.label === "string" ? field.label : ariaLabel;
  const noun = onFiles ? PLURALS[kind] : NOUNS[kind];

  const take = (files: File[]) => {
    const accepted = files.filter((entry) => isAccepted(entry, accept));
    setRejected(accepted.length < files.length);
    if (!accepted.length) return;
    if (onFiles) onFiles(accepted);
    else onChange?.(accepted[0]);
  };

  const dropProps = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      if (!blocked) setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      setDragging(false);
      if (!blocked) take([...event.dataTransfer.files]);
    },
  };

  const spinner = (
    <span
      role="status"
      aria-label="Uploading"
      className="size-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600"
    />
  );

  return (
    <Field
      {...field}
      error={
        error ||
        (rejected
          ? `That file type can't be used. Choose ${noun}.`
          : undefined)
      }
    >
      {(control) => (
        <div {...dropProps}>
          <input
            ref={inputRef}
            type="file"
            hidden
            accept={accept}
            multiple={Boolean(onFiles)}
            disabled={blocked}
            onChange={(event) => {
              const files = [...(event.target.files ?? [])];
              // Lets the same file be picked again after it was removed.
              event.target.value = "";
              if (files.length) take(files);
            }}
          />
          {hasFile && !onFiles ? (
            <>
              <div
                className={`relative overflow-hidden rounded-md border bg-gray-50 ${
                  kind === "file" ? "" : previewClass
                } ${dragging ? "border-brand-600" : "border-line"}`}
              >
                {kind === "file" ? (
                  <div className="flex h-14 items-center gap-3 px-3 text-sm text-gray-900">
                    <FiFile aria-hidden className="size-4 shrink-0 text-gray-500" />
                    <span className="min-w-0 truncate">
                      {file?.name ?? decodeURIComponent(source.split("/").pop() ?? "")}
                    </span>
                  </div>
                ) : !source ? null : kind === "video" ? (
                  <video
                    src={source}
                    controls
                    preload="metadata"
                    className="size-full object-contain"
                  />
                ) : source === failedSource ? (
                  <div className="flex size-full min-h-24 flex-col items-center justify-center gap-1.5 text-xs text-gray-500">
                    <FiImage aria-hidden className="size-4" /> Image not found
                  </div>
                ) : (
                  <img
                    src={source}
                    onError={() => setFailedSource(source)}
                    alt={name ? `${name} preview` : "Preview"}
                    className={`size-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
                  />
                )}
                {loading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-surface/70">
                    {spinner}
                  </div>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Button
                  {...control}
                  size="sm"
                  aria-label={name ? `Replace ${name.toLowerCase()}` : undefined}
                  disabled={blocked}
                  onClick={() => inputRef.current?.click()}
                >
                  Replace
                </Button>
                {value ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={name ? `Remove ${name.toLowerCase()}` : undefined}
                    disabled={blocked}
                    onClick={() => onChange?.(null)}
                  >
                    Remove
                  </Button>
                ) : null}
                {file && kind !== "file" ? (
                  <span
                    title={file.name}
                    className="min-w-0 flex-1 basis-16 truncate text-xs text-gray-500"
                  >
                    {file.name}
                  </span>
                ) : null}
              </div>
            </>
          ) : (
            <button
              {...control}
              type="button"
              disabled={blocked}
              aria-label={
                name ? `Choose ${noun} for ${name.toLowerCase()}` : `Choose ${noun}`
              }
              onClick={() => inputRef.current?.click()}
              className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-md border border-dashed p-3 text-center transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                kind === "file" ? "min-h-24" : previewClass
              } ${
                dragging
                  ? "border-brand-600 bg-brand-50"
                  : error
                    ? "border-red-500 bg-red-50"
                    : "border-gray-400/70 bg-gray-50 enabled:hover:border-gray-500 enabled:hover:bg-gray-100"
              }`}
            >
              {loading ? (
                spinner
              ) : (
                <>
                  <FiUpload aria-hidden className="mb-1 size-4 text-gray-500" />
                  <span className="text-ui font-medium text-gray-900">
                    {prompt ?? `Choose ${noun}`}
                  </span>
                  <span className="text-xs text-gray-500">or drop it here</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </Field>
  );
};
