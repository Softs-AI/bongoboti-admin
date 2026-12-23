import { createContext } from "react";
import { IconType } from "react-icons";
import { FiFileText } from "react-icons/fi";

/** Icon of the current page's menu entry. The layout sets it; PageHeader shows it. */
export const PageIconContext = createContext<IconType>(FiFileText);
