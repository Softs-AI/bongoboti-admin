import { ReactNode } from "react";

export interface MenuItemDef {
  key?: string;
  label: ReactNode;
  icon?: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
  /** Right side: a shortcut, count or balance. */
  aside?: ReactNode;
  /** Internal route or absolute URL; renders a link instead of a button. */
  to?: string;
  newTab?: boolean;
  onClick?: () => void;
  danger?: boolean;
  disabled?: boolean;
  /** Current choice or page: tinted, and announced as current. */
  active?: boolean;
  hidden?: boolean;
  className?: string;
}

/** Surface shared by menus, popovers and listboxes. */
export const popoverSurface =
  "rounded-lg bg-white shadow-popover outline-none transition duration-150 ease-out data-closed:scale-98 data-closed:opacity-0";
