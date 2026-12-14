import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const ProductsListSkeleton = () => {
  return (
    <div className="flex w-full flex-col">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((num: number) => (
        <div
          className="flex animate-pulse items-center justify-between gap-2 overflow-hidden rounded-lg border border-gray-300 p-2 shadow-md"
          key={num}
        >
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <div className="w-full">
            <Skeleton height={30} />
          </div>
          <Skeleton height={30} width={150} />
          <Skeleton height={30} width={150} baseColor="#4F378B" />
        </div>
      ))}
    </div>
  );
};

export default ProductsListSkeleton;
