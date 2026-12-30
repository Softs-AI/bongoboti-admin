import {
  Menu as HeadlessMenu,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";
import { Fragment, ReactElement, ReactNode, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MenuItemDef, popoverSurface } from "./menuItems";

type Side = "top" | "bottom" | "left" | "right";

export interface MenuProps {
  /** The element that opens the menu; must render a `<button>`. */
  trigger: ReactElement;
  items?: MenuItemDef[];
  /** Sections, split by a hairline. Use instead of `items`. */
  groups?: MenuItemDef[][];
  /** Caption at the top, e.g. the record the actions apply to. */
  title?: ReactNode;
  /** Custom block above the items, e.g. who is signed in. */
  header?: ReactNode;
  side?: Side;
  align?: "start" | "end";
  gap?: number;
  /** Width classes for the list. */
  width?: string;
}

const Item = ({ item }: { item: MenuItemDef }) => {
  const className = `flex min-h-8 w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left text-ui transition-none data-disabled:cursor-not-allowed data-disabled:opacity-45 ${
    item.danger
      ? "text-red-700 data-focus:bg-red-50"
      : item.active
        ? "bg-brand-50 font-medium text-brand-700"
        : "text-gray-700 data-focus:bg-gray-100 data-focus:text-gray-900"
  } ${item.className ?? ""}`;
  const content = (
    <>
      {item.icon ? (
        <span
          aria-hidden
          className={`flex size-4 shrink-0 items-center justify-center text-base ${
            item.danger
              ? "text-red-600"
              : item.active
                ? "text-brand-600"
                : "text-gray-500"
          }`}
        >
          {item.icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{item.label}</span>
        {item.description ? (
          <span className="block text-xs font-normal text-gray-500">
            {item.description}
          </span>
        ) : null}
      </span>
      {item.aside !== undefined && item.aside !== null ? (
        <span className="ml-3 shrink-0 text-xs font-normal text-gray-500 tabular-nums">
          {item.aside}
        </span>
      ) : null}
    </>
  );

  return (
    <MenuItem disabled={item.disabled}>
      {item.to && !item.disabled ? (
        <Link
          to={item.to}
          target={item.newTab ? "_blank" : undefined}
          rel={item.newTab ? "noreferrer" : undefined}
          aria-current={item.active || undefined}
          onClick={item.onClick}
          className={className}
        >
          {content}
        </Link>
      ) : (
        <button type="button" onClick={item.onClick} className={className}>
          {content}
        </button>
      )}
    </MenuItem>
  );
};

/** Closes the menu when its button scrolls away, as in a table. Scrolling the list itself keeps it open. */
const CloseOnScroll = () => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const menu = ref.current?.closest<HTMLElement>("[role=menu]");
    const id = menu?.getAttribute("aria-labelledby");
    const button = id ? document.getElementById(id) : null;
    if (!menu || !button) return;
    const { top, left } = button.getBoundingClientRect();
    const onScroll = () => {
      const now = button.getBoundingClientRect();
      if (Math.abs(now.top - top) <= 4 && Math.abs(now.left - left) <= 4)
        return;
      // Once only: the list stays mounted while it fades out.
      window.removeEventListener("scroll", onScroll, true);
      // As if the user pressed Escape.
      menu.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      );
    };
    window.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () => window.removeEventListener("scroll", onScroll, true);
  }, []);

  return <span ref={ref} hidden />;
};

/** List of actions behind a button. */
export const Menu = ({
  trigger,
  items,
  groups,
  title,
  header,
  side = "bottom",
  align = "end",
  gap = 6,
  width = "min-w-48 max-w-80",
}: MenuProps) => {
  const visible = (groups ?? [items ?? []])
    .map((group) => group.filter((item) => !item.hidden))
    .filter((group) => group.length > 0);

  return (
    <HeadlessMenu>
      <MenuButton as={Fragment}>{trigger}</MenuButton>
      <MenuItems
        transition
        anchor={{ to: `${side} ${align}`, gap, padding: 8 }}
        className={`z-[100] overscroll-contain p-1 ${popoverSurface} ${width}`}
      >
        <CloseOnScroll />
        {header ? (
          <div className="mb-1 border-b border-line px-2 pt-1.5 pb-2.5">
            {header}
          </div>
        ) : null}
        {title ? (
          <p className="truncate px-2 pt-1.5 pb-1 text-xs text-gray-500">
            {title}
          </p>
        ) : null}
        {visible.map((group, groupIndex) => (
          <div
            key={group[0].key ?? groupIndex}
            className={groupIndex > 0 ? "mt-1 border-t border-line pt-1" : ""}
          >
            {group.map((item, index) => (
              <Item key={item.key ?? index} item={item} />
            ))}
          </div>
        ))}
      </MenuItems>
    </HeadlessMenu>
  );
};
