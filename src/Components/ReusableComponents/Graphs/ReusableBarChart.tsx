import ReactApexChart from "react-apexcharts";

interface SeriesDataType {
  name: string;
  data: number[];
}

interface Props {
  categories?: string[];
  series: SeriesDataType[];
  chartName: string;
  height: number;
}
const ReusableBarChart = ({ categories, series, chartName, height }: Props) => {
  const options = {
    chart: {
      // type: "bar",
      height: height,
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        // endingShape: "rounded",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: categories ? categories : [],
      title: {
        text: chartName,
      },
    },
    yaxis: {
      /* title: {
        text: "PCS (Product)",
      }, */
    },
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: function (val: any) {
          return val;
        },
      },
    },
  };
  return (
    <ReactApexChart
      options={options}
      series={series ? series : []}
      type="bar"
      height={height}
    />
  );
};

export default ReusableBarChart;
