import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ReactNode } from "react";
import { BiDotsVerticalRounded } from "react-icons/bi";
import { Link } from "react-router-dom";

export type RowActionTone =
  | "brand"
  | "blue"
  | "sky"
  | "green"
  | "amber"
  | "violet"
  | "indigo"
  | "rose"
  | "slate";

export type RowAction = {
  key: string;
  label: string;
  icon: ReactNode;
  tone?: RowActionTone;
  /** Internal route or absolute URL; renders a link instead of a button. */
  to?: string;
  newTab?: boolean;
  onClick?: () => void;
  /** Red styling for destructive actions. */
  danger?: boolean;
  hidden?: boolean;
};

/* Icon tile colours. Full class strings so Tailwind keeps them. */
const TONES: Record<RowActionTone, string> = {
  brand: "bg-[#8a1538]/10 text-[#860f2d]",
  blue: "bg-blue-50 text-blue-600",
  sky: "bg-sky-50 text-sky-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  violet: "bg-violet-50 text-violet-600",
  indigo: "bg-indigo-50 text-indigo-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
};

interface Props {
  /** Each inner array is a section; sections are separated by a divider. */
  groups: RowAction[][];
  /** Small caption at the top of the menu, e.g. the order or product id. */
  title?: string;
  label?: string;
}

const RowActionMenu = ({ groups, title, label = "Actions" }: Props) => {
  const visibleGroups = groups
    .map((group) => group.filter((action) => !action.hidden))
    .filter((group) => group.length > 0);

  return (
    <Menu as="div" className="relative inline-block text-left">
      <MenuButton
        aria-label={label}
        title={label}
        className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 shadow-sm transition hover:border-[#8a1538]/50 hover:text-[#8a1538] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8a1538]/40 data-[open]:border-[#8a1538] data-[open]:bg-[#8a1538] data-[open]:text-white"
      >
        <BiDotsVerticalRounded size={18} />
      </MenuButton>

      <MenuItems
        anchor="bottom end"
        transition
        className="z-[60] min-w-56 origin-top-right rounded-2xl bg-white p-1.5 shadow-xl shadow-black/10 ring-1 ring-black/5 [--anchor-gap:6px] transition duration-100 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
      >
        {title ? (
          <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-gray-400 uppercase">
            {title}
          </p>
        ) : null}

        {visibleGroups.map((group, groupIndex) => (
          <div
            key={group[0].key}
            className={
              groupIndex > 0 ? "mt-1 border-t border-gray-100 pt-1" : ""
            }
          >
            {group.map((action) => {
              const itemClass = `group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-[13px] font-medium whitespace-nowrap transition-colors ${
                action.danger
                  ? "text-rose-600 data-[focus]:bg-rose-50"
                  : "text-gray-700 data-[focus]:bg-gray-50 data-[focus]:text-gray-900"
              }`;
              const content = (
                <>
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-[14px] transition-transform group-data-[focus]:scale-105 ${
                      TONES[action.danger ? "rose" : (action.tone ?? "slate")]
                    }`}
                  >
                    {action.icon}
                  </span>
                  {action.label}
                </>
              );

              return (
                <MenuItem key={action.key}>
                  {action.to ? (
                    <Link
                      to={action.to}
                      target={action.newTab ? "_blank" : undefined}
                      rel={action.newTab ? "noreferrer" : undefined}
                      onClick={action.onClick}
                      className={itemClass}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={action.onClick}
                      className={itemClass}
                    >
                      {content}
                    </button>
                  )}
                </MenuItem>
              );
            })}
          </div>
        ))}
      </MenuItems>
    </Menu>
  );
};

export default RowActionMenu;
