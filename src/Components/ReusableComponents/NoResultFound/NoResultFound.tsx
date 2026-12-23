import { EmptyState } from "@/Components/ui";
import { FiHeart, FiInbox, FiPackage } from "react-icons/fi";

export const NoWishlistFound = () => (
  <EmptyState
    icon={<FiHeart />}
    title="Wishlist is empty"
    message="Nothing has been saved here yet."
  />
);

/** Generic "nothing in this list" state used by orders, users and admins. */
export const NoCartItemFound = () => (
  <EmptyState
    icon={<FiInbox />}
    title="Nothing to show"
    message="No records match this view. Try another filter or date."
  />
);

export const NoProductsFound = () => (
  <EmptyState
    icon={<FiPackage />}
    title="No products found"
    message="Try another search or clear the filters."
  />
);
