import { IconButton, Menu } from "@/Components/ui";
import { ReactNode } from "react";
import { FiMoreVertical } from "react-icons/fi";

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
  disabled?: boolean;
  hidden?: boolean;
};

interface Props {
  /** Each inner array is a section; sections are separated by a divider. */
  groups: RowAction[][];
  /** Small caption at the top of the menu, e.g. the order or product id. */
  title?: string;
  label?: string;
}

/** Everything that can be done to one row, behind a single button. */
const RowActionMenu = ({ groups, title, label = "Actions" }: Props) => (
  <Menu
    title={title}
    groups={groups}
    gap={4}
    trigger={
      <IconButton
        label={label}
        className="data-open:bg-gray-100 data-open:text-gray-900"
      >
        <FiMoreVertical aria-hidden className="size-4" />
      </IconButton>
    }
  />
);

export default RowActionMenu;
