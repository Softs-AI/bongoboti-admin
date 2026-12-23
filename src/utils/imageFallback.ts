import { SyntheticEvent } from "react";

const BLANK_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/** Leaves an empty thumbnail box instead of the browser's broken-image icon. */
export const showBlankImage = (event: SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = BLANK_IMAGE;
};
