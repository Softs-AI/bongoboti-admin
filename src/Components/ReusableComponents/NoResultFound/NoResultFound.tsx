export const NoWishlistFound = () => {
  return (
    <div
      className="flex items-center justify-center flex-col"
      style={{ minHeight: "60vh" }}
    >
      <img
        height={100}
        width={100}
        src="https://behalacollege.in/display_board/assets/images/empty-wishlist.png"
        alt=" wishlist"
        className="h-[350px] md:h-[400px] w-3/4"
      />
    </div>
  );
};
export const NoCartItemFound = () => {
  return (
    <div
      className="flex items-center justify-center flex-col"
      style={{ minHeight: "60vh" }}
    >
      <img
        height={100}
        width={100}
        src="https://cdni.iconscout.com/illustration/premium/thumb/empty-cart-2130356-1800917.png"
        alt="cart"
        className="h-[350px] md:h-[400px] w-3/4"
      />
    </div>
  );
};

export const NoProductsFound = () => {
  return (
    <div
      className="flex items-center justify-center flex-col"
      style={{ minHeight: "60vh" }}
    >
      <img
        height={100}
        width={100}
        src="https://cdni.iconscout.com/illustration/premium/thumb/product-is-empty-8044861-6430770.png?f=webp"
        alt=""
        className="h-[350px] md:h-[400px] w-3/4"
      />
      <p>No Products Found</p>
    </div>
  );
};
