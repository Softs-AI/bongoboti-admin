import { discountPercentage } from "@/Components/utils/PriceCalculator";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { AWS_IMAGE_URL } from "@/environment/environment";


type Props = {
  product: AdminSingleProductType;
};
const SingleProduct = ({ product }: Props) => {
  return (
    <div
      className="overflow-hidden rounded-lg border border-gray-300 p-2 shadow-md"
      key={product.id}
    >
      <div
        className="relative  rounded-lg border-gray-200 bg-slate-200 p-1"
        // onClick={() => router.push(ROUTES.PRODUCTS.VIEW(product.id))}
      >
        {/* Image */}
        <img
          src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
          alt={product.name}
          width={100}
          height={100}
          className="h-40 w-full transform rounded-lg transition-all duration-700 ease-in-out hover:scale-110"
        />

        <div className="absolute left-3 top-2">
          <p className="rounded-2xl bg-blue-400  px-4 py-1 text-sm  font-semibold text-white">
            -{discountPercentage(product.price, product.discountPrice)}%
          </p>
          <p className="mt-1 rounded-2xl  bg-red-500 px-4 py-1  text-sm font-semibold text-white">
            {product.deal}
          </p>
        </div>
      </div>

      {/* Product Info */}
      <div className="px-2 pb-0 pt-3">
        <p className="mb-2 text-sm font-semibold text-black">
          {product.name} - {product?.size}
        </p>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            ৳ {product.discountPrice}{" "}
            <span className="text-sm text-slate-500 line-through">
              ৳{product.price}
            </span>
          </h2>
        </div>

        {/* Add to Cart Button */}
        <button className="bg-primary mt-4 w-full rounded-md py-1 font-semibold text-white hover:bg-[#4F378B]">
          Edit
        </button>
      </div>
    </div>
  );
};

export default SingleProduct;
