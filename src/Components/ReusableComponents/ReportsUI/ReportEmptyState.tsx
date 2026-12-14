interface Props {
  title: string;
  message: string;
}

const ReportEmptyState = ({ title, message }: Props) => (
  <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
    <p className="text-lg font-bold text-gray-700">{title}</p>
    <p className="mt-1 text-sm font-semibold text-gray-500">{message}</p>
  </div>
);

export default ReportEmptyState;
