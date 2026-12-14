import ReactApexChart from "react-apexcharts";

interface SeriesDataType {
  name: string;
  data: number[];
}

interface Props {
  categories?: string[];
  series: SeriesDataType[];
  chartName?: string;
  height: number;
}
const ReusableSpineChart = ({ categories, series, height }: Props) => {
  const options = {
    chart: {
      height: height,
    },
    dataLabels: {
      enabled: true, // Show values on chart
      style: {
        fontSize: "12px",
        fontWeight: "bold",
      },
      background: {
        enabled: true,
        borderRadius: 2,
        opacity: 0.8,
      },
    },
    xaxis: {
      categories: categories,
    },
    tooltip: {
      x: {
        format: "dd/MM/yy HH:mm",
      },
    },
  };
  return (
    <ReactApexChart
      options={options}
      series={series}
      type="area"
      height={height}
    />
  );
};

export default ReusableSpineChart;
