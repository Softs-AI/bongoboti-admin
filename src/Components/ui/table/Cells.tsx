import { AWS_IMAGE_URL } from "@/environment/environment";
import { ReactNode, useState } from "react";
import { FiImage } from "react-icons/fi";
import { Link } from "react-router-dom";

/** Shown wherever a record has no value for a column. */
export const EmptyCell = () => <span className="text-gray-500">–</span>;

const isBlank = (value: ReactNode) =>
  value === undefined || value === null || value === "";

const imageSrc = (image?: string | null) =>
  !image
    ? ""
    : /^(https?:|blob:|data:|\/)/.test(image)
      ? image
      : `${AWS_IMAGE_URL}/${image}`;

/** Small picture of a record, with a neutral icon when it has none. */
export const Thumb = ({
  src,
  title,
  className = "size-9",
}: {
  /** Full URL or an uploaded file key. */
  src?: string | null;
  title?: string;
  className?: string;
}) => {
  const [failedSrc, setFailedSrc] = useState("");
  const url = imageSrc(src);
  return (
    <span
      title={title}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line bg-gray-50 text-gray-400 ${className}`}
    >
      {url && url !== failedSrc ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(url)}
          className="size-full object-cover"
        />
      ) : (
        <FiImage aria-hidden className="size-3.5" />
      )}
    </span>
  );
};

/** Name of the record, with one quiet line under it. */
export const CellMain = ({
  title,
  meta,
  image,
  to,
  onClick,
  aside,
  className = "max-w-80",
}: {
  title: ReactNode;
  meta?: ReactNode;
  /** URL or file key; null for a record that should have a picture but doesn't. */
  image?: string | null;
  to?: string;
  /** Opens the record where there is no page to link to. */
  onClick?: () => void;
  /** Badge or icon right after the title. */
  aside?: ReactNode;
  /** Sets the width at which the text truncates. */
  className?: string;
}) => {
  const hint = typeof title === "string" ? title : undefined;
  const text = "block min-w-0 truncate text-left font-medium text-gray-900";
  const link = `${text} rounded-sm underline-offset-2 hover:text-brand-600 hover:underline`;

  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      {image !== undefined ? <Thumb src={image} /> : null}
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          {to ? (
            <Link to={to} title={hint} className={link}>
              {title}
            </Link>
          ) : onClick ? (
            <button type="button" title={hint} onClick={onClick} className={link}>
              {title}
            </button>
          ) : (
            <span title={hint} className={text}>
              {isBlank(title) ? "–" : title}
            </span>
          )}
          {aside}
        </div>
        {!isBlank(meta) ? (
          <div
            title={typeof meta === "string" ? meta : undefined}
            className="truncate text-xs text-gray-500"
          >
            {meta}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** A number or amount, right-aligned by its column. */
export const CellFigure = ({
  value,
  meta,
  strong = false,
}: {
  value: ReactNode;
  meta?: ReactNode;
  /** For the figure the row is judged by. */
  strong?: boolean;
}) => (
  <div className="whitespace-nowrap tabular-nums">
    {isBlank(value) ? (
      <EmptyCell />
    ) : (
      <span className={strong ? "font-medium text-gray-900" : ""}>{value}</span>
    )}
    {!isBlank(meta) ? (
      <div className="text-xs text-gray-500">{meta}</div>
    ) : null}
  </div>
);
