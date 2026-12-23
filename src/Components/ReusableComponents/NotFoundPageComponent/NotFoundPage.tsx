import { buttonClass } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="flex h-full min-h-[60vh] flex-col items-center justify-center px-6 text-center">
    <p className="text-sm font-medium text-brand-600">404</p>
    <h1 className="mt-2 text-xl font-semibold tracking-tight text-gray-900">
      This page doesn’t exist
    </h1>
    <p className="mt-1 max-w-sm text-sm text-gray-500">
      It may have been moved or deleted, or the address was typed incorrectly.
    </p>
    <Link to={ROUTES.HOME} className={buttonClass("primary", "md", "mt-5")}>
      Go to dashboard
    </Link>
  </div>
);

export default NotFoundPage;
