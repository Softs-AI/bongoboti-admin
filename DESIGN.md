# Bongoboti admin: design system

The panel is a work tool for people who process orders and manage a saree
catalogue all day. It should be quiet, dense and fast to scan. Maroon marks where
you are and what the main action is; everything else is neutral.

Tokens live in `src/App.css` (`@theme`). Shared pieces live in `src/Components/ui`
and `src/Components/ReusableComponents`.

## Colour

| Use | Class |
| --- | --- |
| Primary action, active nav, focus ring, selected state | `brand-600` (`#8a1538`), hover `brand-700` |
| Selected or active background | `brand-50`, `brand-100` |
| Page background / surface / border | `bg-canvas` / `bg-surface` / `border-line` |
| Main text / body / secondary | `gray-900` / `gray-700` / `gray-500` |
| Icons and disabled text only | `gray-400` (fails AA for text) |
| Success, warning, danger, info | `emerald`, `amber`, `red`, `blue`, only for state |

- No raw hex in components. Use `brand-*`, not `[#8a1538]`.
- `gray-*` only. `slate-*` is aliased for old code.
- Danger is `red`, never `rose` or `brand`.
- No violet, indigo, sky, cyan, pink or purple. No gradients.
- Third-party logos (bKash, Pathao, WhatsApp) keep their own colours.

## Type

| Role | Class |
| --- | --- |
| Page title | `text-xl font-semibold tracking-tight` (through `PageHeader`) |
| Panel or dialog title | `text-sm font-semibold` / `text-base font-semibold` |
| Body, inputs, table cells | `text-sm` |
| Labels, meta, dense cells | `text-xs` |
| Table headers | `text-xs font-medium text-gray-500` |

12px is the minimum (`text-2xs`, 11px, only for counters in badges). Sentence case
everywhere; no uppercase tracked labels. Weights: 400, 500, 600. Figures that are
compared use `tabular-nums` and are right-aligned in tables.

## Space, shape, depth

- 4px grid. Page gaps `gap-4`; panel padding `p-4`; between label and field `1.5`.
- Radius: `rounded-md` controls, `rounded-lg` panels, `rounded-2xl` dialogs,
  `rounded-full` avatars and dots only.
- Panels have a border and no shadow. `shadow-popover` for menus,
  `shadow-dialog` for dialogs. Nothing else casts a shadow.
- Never put a panel in a panel. Separate groups inside one with `divide-y divide-line`.
- Controls: 36px (`h-9`) by default, 32px (`h-8`) in table rows and toolbars.
- Icons: `react-icons/fi`, 16px in controls, 14px in dense rows. No tinted tile
  behind an icon. No icon that only repeats its label.

## Components (`@/Components/ui`)

- `Button` `variant="primary|secondary|ghost|danger|danger-soft"` `size="sm|md"`
  `icon` `loading`. One primary per view. `buttonClass(variant, size)` for links.
- `IconButton` needs `label`. `tone="danger"` for delete.
- `Badge` `tone="neutral|brand|success|warning|danger|info"` `dot`. State only.
- Header and sidebar: one `brand-700` surface with the `Motif` weave (`size={44}`).
  Inset fields and trays are `brand-900/35` with a `white/12` ring. Solid white is
  only for the current page, the chosen search scope and incomplete orders.
- `PageHeader` `title count description back actions`: first thing on each page.
- `Panel` `title description actions flush`.
- `Toolbar`: one wrapping row for search and filters.
- `StatStrip` `items`: related figures in one strip, not a card each.
- `Tabs` (views, status filters) and `Segmented` (2 to 4 modes).
- `Skeleton`, `TableSkeleton`, `EmptyState`, `ErrorState`.

In `ReusableComponents`: `AdminTable` (cell classes, `AdminTableWrap`,
`AdminListFooter`), `AdminDataTable`, `AdminFormModal` + `FormSection` +
`FormActions`, `AdminCustomInput`, `AdminCustomDropdown`, `FilterControls`,
`RowActionMenu`, `StatusViewer`, `CustomPagination`, `Modal`.

## Page patterns

- **List**: `PageHeader` → optional `StatStrip` → `Toolbar` → table → pagination.
  Full height through `adminListPageClass`; the table scrolls, the page doesn't.
- **Detail**: `PageHeader` with `back` → main column + 320px side column from `xl`.
- **Form**: sections in one column, max `max-w-5xl`, actions in a sticky footer or
  in the header. Labels above fields. Errors below the field in `red-600`.
- **Report**: `PageHeader` with the period control → `StatStrip` → charts → table.
- **Settings**: section nav on the left from `lg`, save bar that stays in view.

The layout's content area already gives `p-4 lg:p-6` and a definite height. Pages
don't add outer padding, `100vh` maths or their own background.

## Tables

No vertical cell borders and no zebra. Hairline between rows, `hover:bg-gray-50`,
sticky header on `gray-50`. Text left, figures right, actions last. Truncate long
text with a `title`; give the table a `min-w-*` so it scrolls inside its wrapper.

## Charts

Current period `#8a1538`, comparison `#9ca3af`, third series `#e0b4c0`. Status
series use the state colours. Horizontal hairline grid, no gradient fill, no
toolbar unless it was there for export, labels in `gray-500` 12px.

## Interaction

Transitions are `transition-colors duration-150`; popovers fade and scale from 98%.
Nothing blinks, bounces or lifts on hover. Every control has hover, focus-visible,
disabled and, when it calls the API, a loading state. Icon-only buttons have an
accessible name. Destructive actions ask first. Data screens cover loading, empty
and error.
