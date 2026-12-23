import { Thumb } from "@/Components/ui";
import { ChartEmpty } from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { ReactNode } from "react";
import { Link } from "react-router-dom";

export interface ProductRow {
  id: string;
  name: string;
  image: string;
  figure: ReactNode;
  note?: ReactNode;
}

/** Short product list; each row opens that product's sales report. */
const ProductRows = ({ rows, empty }: { rows: ProductRow[]; empty: string }) =>
  rows.length ? (
    <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
      {rows.map((row, index) => (
        <li key={`${row.id}-${index}`} className="m-0 max-h-18 flex-1">
          <Link
            to={ROUTES.SINGLE_PRODUCT_WISE_SALES(row.id)}
            className="flex h-full items-center gap-3 px-5 py-2.5 text-ui transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
          >
            <Thumb src={row.image} />
            <span
              className="min-w-0 flex-1 truncate text-gray-700"
              title={row.name}
            >
              {row.name}
            </span>
            <span className="shrink-0 text-right tabular-nums">
              <span className="block font-medium text-gray-900">
                {row.figure}
              </span>
              {row.note ? (
                <span className="block text-xs text-gray-500">{row.note}</span>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  ) : (
    <ChartEmpty message={empty} />
  );

export default ProductRows;
