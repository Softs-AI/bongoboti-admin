/**
 * Query options shared by the reports. A report opened again within a minute
 * comes from the cache, and the figures on screen stay (dimmed) while another
 * period loads.
 */
export const REPORT_QUERY = {
  staleTime: 60_000,
  cacheTime: 15 * 60_000,
  keepPreviousData: true,
  refetchOnWindowFocus: false,
  // The app default skips `isFetching`, which the reports show.
  notifyOnChangeProps: "all",
} as const;
