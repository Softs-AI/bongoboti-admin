import { createContext } from "react";

/** True inside `Modal`, so shared dialog shells can register their title. */
export const InsideModalContext = createContext(false);
