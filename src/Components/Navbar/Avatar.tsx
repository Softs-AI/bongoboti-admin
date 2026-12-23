import { AWS_IMAGE_URL } from "@/environment/environment";
import { useState } from "react";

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
const Avatar = ({
  name,
  picture,
  className = "size-8 text-xs",
}: {
  name?: string;
  picture?: string;
  className?: string;
}) => {
  const [failedSrc, setFailedSrc] = useState("");
  const src = !picture
    ? ""
    : picture.includes("http")
      ? picture
      : `${AWS_IMAGE_URL}/${picture}`;

  if (!src || src === failedSrc)
    return (
      <span
        aria-hidden
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700 select-none ${className}`}
      >
        {initialsOf(name)}
      </span>
    );

  return (
    <img
      src={src}
      alt=""
      onError={() => setFailedSrc(src)}
      className={`shrink-0 rounded-full bg-gray-100 object-cover ${className}`}
    />
  );
};

export default Avatar;
