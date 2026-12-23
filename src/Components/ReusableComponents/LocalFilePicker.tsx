import { Button } from "@/Components/ui";
import { DragEvent, useEffect, useRef, useState } from "react";
import { FiUpload } from "react-icons/fi";
import { fieldHelperClass, fieldLabelClass } from "./formFieldStyles";

interface Props {
  label: string;
  /** Picked file, uploaded by the caller when the form is saved. */
  file?: File | null | "";
  /** Full URL of the media already saved, shown until a file is picked. */
  existingUrl?: string;
  onChange: (file: File | null) => void;
  kind?: "image" | "video";
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  /** Shape of the preview box, e.g. "aspect-[3/1]". */
  previewClass?: string;
}

/** Click-or-drop file field with a preview; it never uploads by itself. */
const LocalFilePicker = ({
  label,
  file,
  existingUrl,
  onChange,
  kind = "image",
  hint,
  required,
  disabled,
  previewClass = "aspect-video",
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string>();

  useEffect(() => {
    if (!file) {
      setObjectUrl(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const source = objectUrl ?? existingUrl;

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragActive(false);
    const dropped = event.dataTransfer.files?.[0];
    if (!disabled && dropped?.type.startsWith(`${kind}/`)) onChange(dropped);
  };

  return (
    <div className="min-w-0">
      <span className={fieldLabelClass}>
        {label}
        {required ? <span className="text-red-600">*</span> : null}
      </span>

      <input
        ref={inputRef}
        type="file"
        accept={`${kind}/*`}
        hidden
        disabled={disabled}
        onChange={(event) => {
          onChange(event.target.files?.[0] ?? null);
          // Lets the same file be picked again after it was removed.
          event.target.value = "";
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        {source ? (
          <div
            className={`overflow-hidden rounded-md border bg-gray-50 ${previewClass} ${
              dragActive ? "border-brand-600" : "border-line"
            }`}
          >
            {kind === "video" ? (
              <video
                src={source}
                controls
                preload="metadata"
                className="size-full object-contain"
              />
            ) : (
              <img
                src={source}
                alt={`${label} preview`}
                className="size-full object-contain"
              />
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            aria-label={`Choose ${label.toLowerCase()}`}
            onClick={() => inputRef.current?.click()}
            className={`flex w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed px-3 text-center transition-colors disabled:cursor-not-allowed ${previewClass} ${
              dragActive
                ? "border-brand-600 bg-brand-50"
                : "border-gray-300 bg-gray-50 hover:border-gray-400"
            }`}
          >
            <FiUpload aria-hidden className="size-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">
              Choose {kind === "video" ? "a video" : "an image"}
            </span>
            <span className="text-xs text-gray-500">or drop it here</span>
          </button>
        )}
      </div>

      {source ? (
        <div className="mt-2 flex items-center gap-2">
          <Button
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            Replace
          </Button>
          {file ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                disabled={disabled}
                onClick={() => onChange(null)}
              >
                Remove
              </Button>
              <span className="min-w-0 truncate text-xs text-gray-500">
                {file.name}
              </span>
            </>
          ) : null}
        </div>
      ) : null}
      {hint ? <p className={fieldHelperClass}>{hint}</p> : null}
    </div>
  );
};

export default LocalFilePicker;
