const SpinnerLoader = () => (
  <div
    role="status"
    aria-label="Loading"
    className="flex w-full items-center justify-center py-24"
  >
    <span
      aria-hidden
      className="size-6 animate-spin rounded-full border-2 border-gray-200 border-t-brand-600"
    />
  </div>
);

export default SpinnerLoader;
