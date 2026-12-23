/** What the server said went wrong, or `fallback` when it said nothing. */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const data = (error as { response?: { data?: { message?: unknown } } })
    ?.response?.data;
  return typeof data?.message === "string" && data.message
    ? data.message
    : fallback;
};
