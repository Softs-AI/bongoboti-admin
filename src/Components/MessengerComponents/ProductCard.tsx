import { formatTaka } from "@/Components/ui";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import type { MessengerMessage } from "@/Types/messengerTypes";
import { FiImage } from "react-icons/fi";
import { imageUrl } from "./messengerUtils";

/** A product as the customer sees it in Messenger: square photo, name and price. Opens it on the site. */
const ProductCard = ({ product }: { product: MessengerMessage["products"][number] }) => {
  const reduced = product.discountPrice > 0 && product.discountPrice < product.price;
  return (
    <a
      href={`${CLIENT_SIDE_URL}/product/${product.slug}`}
      target="_blank"
      rel="noreferrer"
      title={product.name}
      className="group flex h-full w-33 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-control transition-colors hover:border-brand-600 @md:w-44"
    >
      <span className="grid aspect-square w-full place-items-center overflow-hidden bg-gray-100 text-gray-400">
        {product.mainImageUrl ? (
          <img src={imageUrl(product.mainImageUrl)} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <FiImage aria-hidden className="size-6" />
        )}
      </span>
      <span className="flex flex-1 flex-col justify-between gap-1.5 px-3 py-2.5">
        <span className="line-clamp-2 text-ui leading-snug font-medium text-gray-900 group-hover:text-brand-600">{product.name}</span>
        <span className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
          <span className="text-sm font-semibold text-gray-900">{formatTaka(product.discountPrice || product.price)}</span>
          {reduced ? (
            <s className="text-xs text-gray-500">
              <span className="sr-only">Regular price </span>
              {formatTaka(product.price)}
            </s>
          ) : null}
        </span>
      </span>
    </a>
  );
};

export default ProductCard;
