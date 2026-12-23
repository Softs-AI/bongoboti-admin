import { EmptyState } from "@/Components/ui";

interface Props {
  title: string;
  message: string;
}

const ReportEmptyState = ({ title, message }: Props) => (
  <div className="rounded-lg border border-line bg-surface">
    <EmptyState title={title} message={message} />
  </div>
);

export default ReportEmptyState;
