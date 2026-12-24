export interface BrandType {
  id: string | number;
  name: string;
  image: string;
}

export type BrandListType = BrandType[];

export interface SingleProductOfOrderOrCheckout {
  productId: string;
  name: string;
  brand: string;
  variantLabel?: string;
  image: string;
  price: number;
  discountPrice: number;
  quantity: number;
  _id: string;
}
