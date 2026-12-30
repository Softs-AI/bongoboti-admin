# Bongoboti admin: design system

The panel is a work tool for people who process orders and manage a saree
catalogue all day. It should feel precise, calm and expensive: strong type
hierarchy, tight alignment, hairlines instead of boxes, and maroon kept for where
you are and what the main action is.

Tokens live in `src/App.css` (`@theme`). Every shared piece is exported from
`@/Components/ui`. Pages compose these; they don't draw their own controls.

## 1. Principles

1. **One obvious thing per screen.** One primary button per view. The main figure or
   list is visibly larger or first; everything else steps back.
2. **Hierarchy by type, then space, then a hairline, then a surface.** Reach for a
   panel last. Never put a panel in a panel.
3. **Quiet by default, clear on demand.** Row tools stay hidden or in the row menu;
   status and money stay visible.
4. **Real data only.** No sample figures, no charts for one number, no empty chart
   frame: when there is nothing to plot, the panel shrinks to one line.
5. **Same job, same component.** If a page needs something new, add it to `ui`.

## 2. Tokens

### Colour

| Use | Class |
| --- | --- |
| Primary action, active item, focus ring | `brand-600` (`#8a1538`), hover `brand-700` |
| Selected or active background | `brand-50`, `brand-100` |
| Header and sidebar | `brand-700`, insets `brand-900/35` |
| Page / surface | `bg-canvas` / `bg-surface` |
| Hairline / control border | `border-line` / `border-field` |
| Main text / body / secondary / disabled | `gray-900` / `gray-700` / `gray-500` / `gray-400` |
| Success, warning, danger, info | `emerald`, `amber`, `red`, `blue`; only for state |
| Data series | `chart-1` to `chart-5` |

- No raw hex in components and no `[#...]`. ApexCharts gets its colours from
  `ui/charts/theme.ts`, the one place hex is allowed.
- `gray-*` only. `slate-*` is an alias for old code. Danger is `red`, never brand.
- No violet, indigo, sky, cyan, pink. No gradients. Third-party logos keep their
  colours.

### Type (Geist Variable, with Noto Sans Bengali for Bangla and ৳)

| Role | Class |
| --- | --- |
| Page title | `text-title font-semibold` (through `PageHeader`) |
| Key figure | `text-figure font-semibold tabular-nums` |
| Dialog title | `text-base font-semibold` |
| Panel or section title | `text-heading font-semibold` (15px, through `Panel`, `SectionHeader`, `FormSection`) |
| Inputs, body | `text-sm` (14px) |
| Table cells, menus, navigation, filters | `text-ui` (13px) |
| Labels, meta, table headers, helper text | `text-xs` (12px) |

12px is the minimum (`text-2xs` only inside count badges). Weights 400, 500, 600.
Sentence case; no uppercase tracked labels, no eyebrow above a heading. Figures use
`tabular-nums` and align right in tables. Prose is at most 70ch wide.

### Figures

Money and counts go through `ui/format.ts` (import from `@/Components/ui`; it loads no
chart code). Indian grouping everywhere, never `toLocaleString()` or a local helper.

| Call | Prints | For |
| --- | --- | --- |
| `formatTaka(169170)` | ৳1,69,170 | Money, rounded to whole taka |
| `formatTaka(99.5, 2)` | ৳99.50 | Order totals and payouts; decimals only when there are any |
| `formatNumber(1286)` | 1,286 | Counts and rates |
| `formatCompact(1250000)` | 12.5L | Chart axes and other tight spots |

Invoice PDFs keep their own format.

### Space, shape, depth

- 4px grid. Between sections `gap-5`; between related blocks `gap-3`; panel padding
  `p-5` (tables run edge to edge); label to field `1.5`; between fields `gap-x-4 gap-y-5`.
- Radius: chips `rounded-sm` 6px, controls `rounded-md` 8px, panels `rounded-lg`
  12px, dialogs `rounded-2xl` 16px. `rounded-full` only for avatars, dots, switches.
- Panels: `border border-line shadow-panel`. Controls: `shadow-control`. Menus:
  `shadow-popover`. Dialogs: `shadow-dialog`. Nothing else.
- Control heights: `--control-sm` 32px (toolbars, table rows), `--control-md` 36px
  (default, all forms), `--control-lg` 40px (login pages). Nothing in between. On phones they
  grow to 36, 40 and 44px by themselves.
- Icons: `react-icons/fi`. 16px in controls, 14px in dense rows. No tinted tile
  behind an icon, and no icon that only repeats its label.

### Motion

`transition-colors duration-150`; popovers and dialogs fade and scale from 0.98 in
150ms with `ease-out`; drawers slide in 200ms. Charts and page loads don't animate.
Reduced motion is handled globally.

## 3. Form controls

One architecture: a `Field` (label, required mark, helper, error, ids) around a
control. The typed fields below already include `Field`. Pass `label`; when there is
no visible label pass `aria-label`.

Shared props, `FieldProps`:

```ts
label?: ReactNode; required?: boolean; helper?: ReactNode; error?: string | false;
/** Right side of the label row, e.g. a counter or a link. */
labelAside?: ReactNode; size?: "sm" | "md" | "lg"; className?: string; id?: string;
```

| Component | Notes |
| --- | --- |
| `TextField` | All native `<input>` props. `type` text, email, tel, url, number, time. `leading`, `trailing` for an icon or unit |
| `PasswordField` | Show and hide button |
| `NumberField`, `CurrencyField`, `PercentField` | Native change events; right unit (৳, %), no spinner arrows, no change on mouse wheel |
| `SearchField` | `value`, `onSubmit(value)`; applies on Enter, clears with ×. `live` calls `onSubmit` while typing |
| `TextAreaField` | `rows`, `autoGrow`, `maxLength` shows a counter |
| `SelectField` | `options: {value,label,disabled?}[]`, `placeholder`, native change event. For up to about 12 options |
| `FilterSelect` | Toolbar filter: `value`, `allLabel`, `options`, `onChange(value)`; tinted when set |
| `Combobox` | Searchable single select: `value`, `options`, `onChange(value)`, `clearable`, `onSearch?` (debounced, for server search), `loading?`, `valueLabel?` for a value not in `options`, `filter` for toolbars |
| `MultiSelect` | Searchable, chips in the field: `value: string[]`, `options`, `onChange(string[])`, `onSearch?`, `loading?` |
| `DateField` | `value` and `onChange` are `"yyyy-mm-dd"`; `min`, `max`, `clearable`, `filter` |
| `DateRangeField` | `value: {from,to}`, `onChange` (once, when both days are known), `presets?: {label,from,to}[]`, `min`, `max`, `clearable`, `filter` |
| `DateTimeField` | `value` and `onChange` are local `"yyyy-mm-ddThh:mm"` |
| `Checkbox`, `Radio`, `RadioGroup` | `label`, `description`; `Checkbox` has `indeterminate` |
| `Switch` | `checked`, `onChange(boolean)`, `label`, `description`; the row toggles |
| `OtpField` | `length`, `value`, `onChange`; paste and SMS autofill |
| `FileField` | Click or drop, preview, replace, remove; never uploads by itself. `value: File \| url \| null`, `savedUrl` for a saved file that can only be replaced, `onChange(file \| null)`, `kind="image\|video\|file"`, `previewClass`, `loading`; `onFiles(files)` takes several |
| `ColorField` | Picker, hex code and `presets`; only for colours that are content |

Dates are local strings from end to end. Use `todayValue()`, `toDateValue(date)` and
`addDays(value, n)`; never `toISOString()`, which moves the day in Bangladesh.

States, the same everywhere: rest `border-field shadow-control`; hover
`border-gray-400`; focus `border-brand-600` + `ring-3 ring-brand-600/12`; error
`border-red-500` with the red ring and the message under the field; disabled
`bg-gray-100 text-gray-500`; read-only `bg-gray-50`, no shadow. Placeholder
`gray-500`. Error text replaces helper text in the same place.

`FormSection` `title description icon aside children`: a white card per group of fields, in
pages and in dialogs; never put it in a `Panel`. Leave the title out when a dialog has one
group. `FormBand`: tinted strip that closes a section. `FormColumns` `aside`: fields with a
320px column for pictures, in `xl` dialogs. `FormGrid` `cols={1|2|3}` follows its own width,
not the screen's; a wide field takes `className="sm:col-span-full"`. `FormFooter`: sticky
actions, primary last, with `status` on the left. `FormDialog` is `Dialog` with Cancel and
the save action: `submitLabel onSubmit saving loading submitDisabled`, plus `loadError onRetry`
for a record that could not be loaded.

Required fields have a red `*` after the label. Validation messages say what to do:
"Enter an 11-digit phone number", not "Invalid".

## 4. Buttons

`Button` `variant` `size="sm|md|lg"` `icon` `iconEnd` `loading`. `buttonClass()` for
links. `IconButton` needs `label`.

| Variant | Use |
| --- | --- |
| `primary` | The one main action |
| `secondary` | Default. White, border |
| `outline` | Transparent with a border, on tinted surfaces |
| `ghost` | Low-weight actions, toolbars |
| `danger` | Confirming something destructive, in a dialog |
| `danger-soft` | Opens that dialog |

`DropdownButton` `label items` opens a menu; `SplitButton` adds a menu to a primary
action. Both take the same items as `Menu`. Loading keeps the button's width. Labels are verb + object: "Add product".

## 5. Tables

`DataTable<T>` is the only way to draw a list of records.

```tsx
<DataTable
  label="Brands" rows={rows} rowKey={(r) => r._id} loading={isLoading}
  error={isError ? "Brands could not be loaded." : undefined} onRetry={refetch}
  columns={[
    { key: "name", header: "Brand", cell: (r) => <CellMain title={r.name} meta={r.slug} image={r.logo} /> },
    { key: "products", header: "Products", align: "right", sortable: true, cell: (r) => r.count },
    { key: "actions", header: "", align: "right", sticky: "right", width: 48, cell: (r) => <RowActionMenu groups={...} /> },
  ]}
  empty={<EmptyState title="No brands yet" action={...} />}
  pagination={{ page, pageSize, total, onPageChange, onPageSizeChange }}
/>
```

Also: `sort` + `onSortChange`, `selection={{selected,onChange}}` + `bulkActions`,
`onRowClick`, `expandedRow`, `minWidth`, `density="regular|compact"`, `fill` (the
table scrolls inside the page; default for list pages), `bare` (inside a `Panel flush`),
`toolbar`, `rowClassName`, `cards`, `wideOnPhone` on a column, and `sortValue` on a column to sort the loaded rows in the
browser. `footer` on a column prints a total row. Images take a URL or an uploaded key.
Return `<></>` from a cell that should stay blank; `null` prints "–".

- Header 36px, `bg-gray-50`, sticky, `text-xs font-medium text-gray-500`. Rows are 44px
  with one line and 56px with two. Cell padding `px-3`, `first:pl-5 last:pr-5`.
- Hairline between rows, `hover:bg-gray-50`. No vertical lines, no zebra.
- Text left, figures right, status after the name, actions last in a sticky column.
- At most one visible icon action in a row; the rest go in `RowActionMenu`.
- Two lines per cell at most: main in `gray-900 font-medium`, meta in `text-xs gray-500`.
- Truncate with a `title`. Empty values are "–".
- Page numbers, page size and "1 to 20 of 128" come from `pagination`.

## 6. Charts

`ui/charts`, on ApexCharts. Give `LineChart`, `AreaChart`, `BarChart`, `RankedBars` or
`DonutChart` data and a `label`; they own the look. Import from `@/Components/ui/charts`:
the chart library loads with the first chart drawn. Hex lives only in `charts/theme.ts`.

```tsx
<BarChart
  label="Orders per hour" categories={hours} format="number"
  series={[{ name: "Today", data }, { name: "Yesterday", data: before, comparison: true }]}
/>
<RankedBars title="Created from" items={[{ name: "Website", value: 12 }]} />
<KpiRow>
  <Kpi emphasis label="Sales" value={formatTaka(now)} change={{ current: now, previous, format: formatTaka, versus: "vs 21 Dec" }} />
</KpiRow>
```

- `format` is `taka` (default), `number` or a function. A series can carry a `tone` for a
  status and `dashed`.
- No chart toolbar, zoom or pan. `ChartDownload` in the Panel's `actions` saves the figures
  as CSV; `downloadCsv(name, rows)` does it for anything else.
- `KpiRow` lays out its direct children, so give it `Kpi`s without a wrapper; `bare` goes at
  the top of a panel.
- Panels in one row share a height. Give the shorter one `fill` so its list or rows spread
  out instead of leaving a gap at the bottom.
- `StepBars` for a path people drop out of (visit, cart, order): steps keep their order and
  each shows its share of the first.
- `RankedBars` shows the top 6 and a "Show all" button for the rest; it never scrolls inside.

- Current period `chart-1`; comparison `chart-3`, a grey column beside its
  figure in `BarChart` and dashed in `LineChart`; more series in token order.
  Status series use the state colours.
- Horizontal hairline grid only; 12px `gray-500` axis labels; ৳ axis in compact form
  (৳12K); tooltip is a white popover with a dot, name and right-aligned figure.
- Legend top left, only with two or more series. Area fill is flat at 8%.
- Up to 5 slices in a donut, the rest as "Other". Prefer `RankedBars` for rankings.
- No data: `ChartEmpty`, 96px high. Loading: `ChartSkeleton` at the chart's height.
- `Kpi` / `KpiRow` for headline figures: label, figure, change against the last period.
  The first one may be `emphasis`. Never a grid of identical cards with icons.

## 7. Other components

`Badge` (state only), `StatusBadge`, `Tabs`, `Segmented`, `Menu`, `Popover`, `Tooltip`,
`Dialog` (`title description footer size="sm|md|lg|xl"`; `canvas` for a body of `FormSection`
cards, which `FormDialog` always has; the header carries the page's icon tile), `FormDialog`, `ConfirmDialog`,
`confirmDialog(options)` (the same as a promise, for handlers), `Drawer`,
`Alert` (`tone title action`), `Toast` styles, `Pagination`, `Avatar`, `Progress`,
`Breadcrumbs`, `Skeleton`, `EmptyState`, `ErrorState`, `DescriptionList` (label and value
pairs), `FilterBar`, `PageHeader`,
`SectionHeader`, `Panel`.

`FilterBar` `search={SearchField props}`, filters as children (`FilterSelect`,
`Combobox filter`, `DateRangeField filter`), `foldedCount` to put them behind a "Filters"
button on a phone, `actions` on the right, `onClear` while something is
applied, and `active={[{key,label,value,onRemove}]}` for filters the controls don't show.

## 8. Layout

- Every page starts with `PageHeader`: a white band, one line of about 56px on a wide screen (the description goes under the title below `2xl`), with
  the page's sidebar icon in a maroon weave tile, then title, count, description and actions
  over a faint weave. Keep the description to one short sentence: it is cut at one line. No back link: the sidebar and the header breadcrumb do that. The icon comes from `findPageIcon`
  in `DashboardMenu/menu.ts`; a page outside the menu gets a line in `ICONS_BY_PATH`.

- `Layouts/pageAccess.ts` keeps a role out of pages its menu hides. A page linked from
  elsewhere for that role goes in `LINKED_PAGES`. The backend still has to check every request.
- The shell gives the page `p-4 lg:p-6` and a definite height. Pages add no outer
  padding, `100vh` maths or background of their own.
- **List**: `PageHeader` → `FilterBar` → `DataTable fill`. The table scrolls, the page
  doesn't.
- **Detail**: `PageHeader` with status and the main action → main column + 340px
  side column from `xl`.
- Pages use the full width: no `max-w-*` around a page or form. Fill wide screens with
  more columns, not longer fields.
- **Form page**: `FormSection`s, in a `SettingsLayout` when there are more than five, sticky `FormFooter`.
- **Long record form** (product and landing page editors): one `FormSection` per section, and from `xl` a sticky
  320px rail with a live preview and the section nav with what each section still
  needs. Below `xl` the nav is a sideways row at the top (`SectionNav asides`).
- **Report**: `PageHeader` with the period control → `KpiRow` → chart → table.
- **Settings**: `SettingsLayout` (nav card with icons, a sideways row below `xl`), one
  `SettingsCard` with the same icon per topic, save bar only when something changed.
- Pick the layout for the task. Don't repeat one card grid on every page.

### Scrolling

One vertical scroller per view: the page, or the table in a `fill` page, never both.
Dialog bodies scroll between a fixed header and footer. Wide tables scroll sideways
inside their own wrapper with a sticky first or last column. The page never scrolls
sideways. `overscroll-contain` on drawers, dialogs and menus. Scrollbars come from
`App.css`; don't restyle or hide them on content.

### Responsive

Phone 390, tablet 768, laptop 1280, desktop 1440 and 1920. Under `sm`, dialogs fill the
width, tables become cards, and filters fold behind a button. Inputs are 16px on touch screens so iOS doesn't zoom.

### Phone: an app, not a small website

- `PageHeader` is a plain title on the canvas, without the band, icon tile and weave. One
  action sits beside the title; two or more share a row under it.
- Below 768px the sidebar is a drawer and `AppTabBar` shows the four pages the role uses most,
  plus Menu. Records, forms and Dalal Chat (`isInnerPage`) show Back instead of the tabs, so
  their own footer has the bottom edge.
- `DataTable` draws a card per row: the first column is its heading, columns without a header
  are its actions, the rest are label and value pairs. Mark messages and addresses
  `wideOnPhone`. Pass `cards={false}` only for figures that are compared down a column.
- Chat pages fill the screen edge to edge. Fixed edges respect the safe areas; use
  `var(--safe-bottom, env(safe-area-inset-bottom))` inside a page.

## 9. Accessibility

Text contrast 4.5:1; visible `:focus-visible` everywhere; every control has a name;
colour is never the only signal; dialogs trap and return focus; menus and comboboxes
work with arrow keys, Enter and Escape; errors are linked with `aria-describedby`; live
results use `role="status"`; touch targets are at least 32px, 40px on phones.

## 10. Rules for a new page

1. Start from the matching pattern in section 8, using only `@/Components/ui`.
2. No raw `<input>`, `<select>`, `<textarea>`, `<table>` or styled `<button>` in a page.
3. No hex, no one-off radius, shadow, height or font size.
4. Cover loading, empty, error and long-text states.
5. Check it at 390, 768, 1280 and 1920 before calling it done.
6. Something missing? Add it to `ui` and to this file, then use it.
