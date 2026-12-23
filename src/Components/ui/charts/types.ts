export type SeriesTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface ChartSeries {
  name: string;
  data: number[];
  /** State colour, for series that stand for a status. */
  tone?: SeriesTone;
  /** The period compared against: grey, and dashed as a line. */
  comparison?: boolean;
  /** Dashed line, to tell apart series that share a meaning without colour. */
  dashed?: boolean;
}

/** `taka` prints money, `number` plain counts. */
export type ChartFormat = "taka" | "number" | ((value: number) => string);

export interface AxisChartProps {
  /** Says what the chart shows; read out in place of the drawing. */
  label: string;
  categories: string[];
  series: ChartSeries[];
  height?: number;
  format?: ChartFormat;
  /** Heading of the tooltip for a point; the category when left out. */
  tooltipTitle?: (index: number) => string;
  empty?: string;
}
