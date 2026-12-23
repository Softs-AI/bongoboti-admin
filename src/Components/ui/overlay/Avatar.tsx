import { AWS_IMAGE_URL } from "@/environment/environment";
import { useState } from "react";

const SIZES = {
  xs: "size-6 text-2xs",
  sm: "size-8 text-xs",
  md: "size-9 text-xs",
  lg: "size-12 text-base",
  xl: "size-20 text-2xl",
};

const initialsOf = (name?: string) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => Array.from(part)[0])
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join("")
    .toUpperCase() || "?";

/** Profile picture, or initials when there is none or it fails to load. */
export const Avatar = ({
  name,
  picture,
  size = "sm",
  className = "",
}: {
  name?: string;
  /** Full URL or an uploaded file key. */
  picture?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) => {
  const [failedSrc, setFailedSrc] = useState("");
  const src = !picture
    ? ""
    : /^(https?:|blob:|data:)/.test(picture)
      ? picture
      : `${AWS_IMAGE_URL}/${picture}`;

  if (!src || src === failedSrc)
    return (
      <span
        aria-hidden
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700 select-none ${SIZES[size]} ${className}`}
      >
        {initialsOf(name)}
      </span>
    );

  return (
    <img
      src={src}
      alt=""
      onError={() => setFailedSrc(src)}
      className={`shrink-0 rounded-full bg-gray-100 object-cover ${SIZES[size]} ${className}`}
    />
  );
};
