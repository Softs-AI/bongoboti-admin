import { FiDownload } from "react-icons/fi";
import { IconButton } from "../Button";
import { downloadCsv } from "./downloadCsv";
import type { ChartSeries } from "./types";

/** Saves what a chart shows as a CSV. Goes in the actions of its Panel. */
export const ChartDownload = ({
  name,
  column = "Period",
  categories,
  series,
}: {
  /** File name, and what the button says it downloads. */
  name: string;
  /** Header of the first column. */
  column?: string;
  categories: string[];
  series: Pick<ChartSeries, "name" | "data">[];
}) =>
  categories.length ? (
    <IconButton
      label={`Download ${name.toLowerCase()} as CSV`}
      onClick={() =>
        downloadCsv(name, [
          [column, ...series.map((entry) => entry.name)],
          ...categories.map((category, index) => [
            category,
            ...series.map((entry) => entry.data[index] ?? 0),
          ]),
        ])
      }
    >
      <FiDownload aria-hidden className="size-4" />
    </IconButton>
  ) : null;
