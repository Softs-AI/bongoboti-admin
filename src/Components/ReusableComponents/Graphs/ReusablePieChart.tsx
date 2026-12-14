import ReactApexChart from "react-apexcharts";

interface Props {
  series: number[];
  labels: string[];
  width: number;
}

const ReusablePieChart = ({ series, labels, width }: Props) => {
  const options = {
    chart: {
      width: width,
    },
    labels: labels,
    legend: {
      position: "bottom" as "bottom",
    },
  };
  return (
    <ReactApexChart
      options={options}
      series={series}
      type="pie"
      width={width}
    />
  );
};

export default ReusablePieChart;
