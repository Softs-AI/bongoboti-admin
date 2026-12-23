import { useId } from "react";

/** Quatrefoil weave, drawn as hairlines on brand-coloured surfaces. */
export const Motif = ({
  size = 86,
  className = "text-white/10",
}: {
  size?: number;
  className?: string;
}) => {
  const id = useId();
  const radius = size * 0.7;
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    >
      <defs>
        <pattern
          id={id}
          width={size}
          height={size}
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" stroke="currentColor">
            <circle cx={0} cy={0} r={radius} />
            <circle cx={size} cy={0} r={radius} />
            <circle cx={0} cy={size} r={radius} />
            <circle cx={size} cy={size} r={radius} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};
