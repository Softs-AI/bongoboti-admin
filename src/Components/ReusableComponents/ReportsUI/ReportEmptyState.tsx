import { EmptyState, Panel } from "@/Components/ui";

const ReportEmptyState = ({
  title,
  message,
}: {
  title: string;
  message: string;
}) => (
  <Panel flush>
    <EmptyState title={title} message={message} />
  </Panel>
);

export default ReportEmptyState;
