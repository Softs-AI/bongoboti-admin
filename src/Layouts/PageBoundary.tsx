import { Button, EmptyState, Skeleton, TableSkeleton } from "@/Components/ui";
import { Component, ReactNode, Suspense } from "react";
import { FiAlertCircle } from "react-icons/fi";

const PageFallback = () => (
  <div>
    <Skeleton className="mb-5 h-6 w-44" />
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <TableSkeleton />
    </div>
  </div>
);

/**
 * Keeps the sidebar and header alive when a page chunk is loading or fails,
 * e.g. an open tab asking for a file that a newer deploy replaced.
 */
class PageBoundary extends Component<
  { resetKey: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  // Navigating away clears a failure without remounting healthy pages.
  componentDidUpdate(previous: { resetKey: string }) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey)
      this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed)
      return (
        <Suspense fallback={<PageFallback />}>{this.props.children}</Suspense>
      );
    return (
      <div role="alert">
        <EmptyState
          icon={<FiAlertCircle />}
          title="This page could not be opened"
          message="A newer version of the panel may be available. Reload to try again."
          action={
            <Button variant="primary" onClick={() => window.location.reload()}>
              Reload
            </Button>
          }
        />
      </div>
    );
  }
}

export default PageBoundary;
