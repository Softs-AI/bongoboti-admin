import { ReactNode } from "react";

interface Props {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  tone: "blue" | "green" | "amber" | "violet";
}

const TONES = {
  blue: "bg-blue-50 text-blue-600 border-blue-100",
  green: "bg-green-50 text-green-600 border-green-100",
  amber: "bg-amber-50 text-amber-600 border-amber-100",
  violet: "bg-violet-50 text-violet-600 border-violet-100",
};

const StatCard = ({ label, value, hint, icon, tone }: Props) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-bold tracking-wide text-gray-500">{label}</p>
        <p className="mt-2 truncate text-2xl font-bold text-gray-800">{value}</p>
        {hint && (
          <p className="mt-1 truncate text-xs font-semibold text-gray-400">
            {hint}
          </p>
        )}
      </div>
      <span className={`rounded-xl border p-2.5 ${TONES[tone]}`}>{icon}</span>
    </div>
  </div>
);

export default StatCard;
