import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ReactNode } from "react";
import { FiMoreVertical } from "react-icons/fi";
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
  /** Accepted for older callers; only `danger` changes the look. */
  tone?: RowActionTone;
  /** Internal route or absolute URL; renders a link instead of a button. */
  to?: string;
  newTab?: boolean;
  onClick?: () => void;
  /** Red styling for destructive actions. */
  danger?: boolean;
  hidden?: boolean;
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
        className="flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 data-[open]:bg-gray-100 data-[open]:text-gray-900"
      >
        <FiMoreVertical aria-hidden className="size-4" />
      </MenuButton>

      <MenuItems
        anchor="bottom end"
        transition
        className="z-[100] min-w-48 origin-top-right rounded-lg bg-white p-1 shadow-popover transition duration-100 ease-out [--anchor-gap:4px] focus:outline-none data-[closed]:scale-[0.98] data-[closed]:opacity-0"
      >
        {title ? (
          <p className="truncate px-2 pt-1 pb-1.5 text-xs text-gray-500">
            {title}
          </p>
        ) : null}

        {visibleGroups.map((group, groupIndex) => (
          <div
            key={group[0].key}
            className={
              groupIndex > 0 ? "mt-1 border-t border-line pt-1" : ""
            }
          >
            {group.map((action) => {
              const itemClass = `flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm whitespace-nowrap ${
                action.danger
                  ? "text-red-700 data-[focus]:bg-red-50"
                  : "text-gray-700 data-[focus]:bg-gray-100 data-[focus]:text-gray-900"
              }`;
              const content = (
                <>
                  <span
                    aria-hidden
                    className={`flex size-4 shrink-0 items-center justify-center text-base ${
                      action.danger ? "text-red-600" : "text-gray-400"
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
