export interface MoneyV2 {
  amount: string;
  currencyCode: string;
}

export interface ShopifyImage {
  id?: string;
  url: string;
  altText: string | null;
  width?: number;
  height?: number;
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  sku: string | null;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: MoneyV2;
  compareAtPrice: MoneyV2 | null;
  selectedOptions: SelectedOption[];
  image?: ShopifyImage | null;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface ShopifyProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml?: string;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  createdAt: string;
  featuredImage: ShopifyImage | null;
  images: ShopifyImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  priceRange: {
    minVariantPrice: MoneyV2;
    maxVariantPrice: MoneyV2;
  };
  compareAtPriceRange?: {
    minVariantPrice: MoneyV2;
    maxVariantPrice: MoneyV2;
  };
  details?: {
    fabric: string;
    fit: string;
    care: string;
  };
  colorSwatches?: Record<string, string>;
}

export interface ShopifyCollection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ShopifyImage | null;
  productsCount?: number;
  products?: ShopifyProduct[];
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    sku: string | null;
    availableForSale: boolean;
    selectedOptions: SelectedOption[];
    price: MoneyV2;
    compareAtPrice: MoneyV2 | null;
    image: ShopifyImage | null;
    product: {
      id: string;
      handle: string;
      title: string;
      vendor: string;
      productType: string;
    };
  };
  cost: {
    totalAmount: MoneyV2;
    subtotalAmount: MoneyV2;
  };
}

export interface CartDiscountCode {
  code: string;
  applicable: boolean;
}

export interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  discountCodes: CartDiscountCode[];
  cost: {
    subtotalAmount: MoneyV2;
    totalAmount: MoneyV2;
    totalTaxAmount?: MoneyV2 | null;
    discountAmount?: MoneyV2 | null;
  };
}

export interface CustomerAddress {
  id: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2?: string | null;
  city: string;
  province: string;
  zip: string;
  country: string;
  phone?: string | null;
  isDefault?: boolean;
}

export interface CustomerOrderLineItem {
  title: string;
  quantity: number;
  variantTitle: string;
  price: MoneyV2;
  imageUrl?: string | null;
}

export interface CustomerOrder {
  id: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: MoneyV2;
  lineItems: CustomerOrderLineItem[];
}

export interface ShopifyCustomer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  acceptsMarketing: boolean;
  defaultAddress?: CustomerAddress | null;
  addresses: CustomerAddress[];
  orders: CustomerOrder[];
}

export type CollectionSortKey =
  | 'featured'
  | 'best-selling'
  | 'price-asc'
  | 'price-desc'
  | 'newest';

export interface CollectionFilterParams {
  category?: string[];
  size?: string[];
  color?: string[];
  gender?: string[];
  availability?: 'in-stock' | 'all';
  minPrice?: number;
  maxPrice?: number;
  sort?: CollectionSortKey;
}

export interface CollectionFacets {
  categories: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  genders: string[];
  priceBounds: { min: number; max: number };
}
