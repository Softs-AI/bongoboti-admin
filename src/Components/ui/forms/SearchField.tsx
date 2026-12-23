import { ReactNode, useEffect, useState } from "react";
import { FiCornerDownLeft, FiSearch, FiX } from "react-icons/fi";
import {
  BARE_INPUT,
  CONTROL_HEIGHT,
  controlClass,
  ControlSize,
  INNER_BUTTON,
} from "./controlClass";

export interface SearchFieldProps {
  value: string;
  onSubmit: (value: string) => void;
  /** Calls `onSubmit` on every keystroke, for lists filtered in the browser. */
  live?: boolean;
  placeholder?: string;
  "aria-label"?: string;
  icon?: ReactNode;
  size?: ControlSize;
  inputMode?: "text" | "search" | "numeric" | "tel";
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Search box for toolbars. Applies on Enter and clears with the ×. */
export const SearchField = ({
  value,
  onSubmit,
  live = false,
  placeholder = "Search",
  "aria-label": ariaLabel,
  icon,
  size = "sm",
  inputMode = "search",
  autoFocus,
  disabled,
  className = "w-full sm:w-64",
}: SearchFieldProps) => {
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);

  const pending = !live && draft.trim() !== (value ?? "");
  const submit = () => {
    if (pending) onSubmit(draft.trim());
  };

  return (
    <div
      role="search"
      className={controlClass(
        { size, disabled },
        `flex items-center gap-2 pr-1 pl-2.5 ${CONTROL_HEIGHT[size]} ${className}`,
      )}
    >
      <span aria-hidden className="shrink-0 text-gray-500 [&>svg]:size-3.5">
        {icon ?? <FiSearch />}
      </span>
      <input
        type="text"
        enterKeyHint="search"
        inputMode={inputMode}
        aria-label={ariaLabel ?? placeholder}
        placeholder={placeholder}
        value={draft}
        autoFocus={autoFocus}
        disabled={disabled}
        onChange={(event) => {
          setDraft(event.target.value);
          if (live) onSubmit(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            // Inside a form, Enter would submit it.
            event.preventDefault();
            submit();
          } else if (event.key === "Escape" && draft && (pending || live)) {
            // The first Escape undoes the text; it must not close a dialog too.
            event.preventDefault();
            setDraft(live ? "" : (value ?? ""));
            if (live) onSubmit("");
          }
        }}
        className={`h-full ${BARE_INPUT}`}
      />
      {pending && draft.trim() ? (
        <button
          type="button"
          aria-label="Apply search"
          title="Press Enter to search"
          onClick={submit}
          className={INNER_BUTTON}
        >
          <FiCornerDownLeft aria-hidden />
        </button>
      ) : null}
      {draft ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setDraft("");
            if (value || live) onSubmit("");
          }}
          className={INNER_BUTTON}
        >
          <FiX aria-hidden />
        </button>
      ) : null}
    </div>
  );
};
