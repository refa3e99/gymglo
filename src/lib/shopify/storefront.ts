import { shopifyFetch } from './client';
import {
  GET_CART_QUERY,
  GET_COLLECTIONS_QUERY,
  GET_COLLECTION_BY_HANDLE_QUERY,
  GET_CUSTOMER_QUERY,
  GET_PRODUCTS_QUERY,
  GET_PRODUCT_BY_HANDLE_QUERY,
  GET_PRODUCT_RECOMMENDATIONS_QUERY,
  SEARCH_PRODUCTS_QUERY,
} from './queries';
import {
  CART_CREATE_MUTATION,
  CART_DISCOUNT_CODES_UPDATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION,
  CUSTOMER_ADDRESS_CREATE_MUTATION,
  CUSTOMER_ADDRESS_DELETE_MUTATION,
  CUSTOMER_CREATE_MUTATION,
} from './mutations';
import { extractCollectionFacets, filterAndSortProducts } from '../utils/commerce';
import type {
  CollectionFacets,
  CollectionFilterParams,
  CustomerAddress,
  ShopifyCart,
  ShopifyCollection,
  ShopifyCustomer,
  ShopifyProduct,
} from './types';

const CART_ID_STORAGE_KEY = 'gg_cart_id';
const CUSTOMER_TOKEN_STORAGE_KEY = 'gg_customer_token';
const NEWSLETTER_STORAGE_KEY = 'gg_newsletter_email';

interface GraphQLNodes<T> {
  nodes: T[];
}

interface RawShopifyProduct extends Omit<ShopifyProduct, 'images' | 'variants'> {
  images: GraphQLNodes<ShopifyProduct['images'][number]>;
  variants: GraphQLNodes<ShopifyProduct['variants'][number]>;
}

interface RawShopifyCart extends Omit<ShopifyCart, 'lines'> {
  lines: GraphQLNodes<ShopifyCart['lines'][number]>;
}

interface RawShopifyCollection extends Omit<ShopifyCollection, 'products'> {
  products?: GraphQLNodes<{ featuredImage?: ShopifyCollection['image'] }>;
}

function readLocalStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalStorage(key: string, value: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // ignore storage errors
  }
}

function normalizeProduct(raw: RawShopifyProduct): ShopifyProduct {
  return {
    ...raw,
    images: raw.images?.nodes || [],
    variants: raw.variants?.nodes || [],
  };
}

function normalizeCart(raw: RawShopifyCart): ShopifyCart {
  return {
    ...raw,
    lines: raw.lines?.nodes || [],
  };
}

export async function getCollections(): Promise<ShopifyCollection[]> {
  const data = await shopifyFetch<{
    collections: GraphQLNodes<RawShopifyCollection>;
  }>({
    query: GET_COLLECTIONS_QUERY,
    variables: { first: 20 },
  });

  return data.collections.nodes.map((col) => ({
    id: col.id,
    handle: col.handle,
    title: col.title,
    description: col.description,
    image: col.image || col.products?.nodes?.[0]?.featuredImage || null,
  }));
}

export async function getRawCollectionByHandle(
  handle: string
): Promise<ShopifyCollection | null> {
  if (
    handle === 'all' ||
    handle === 'new-arrivals' ||
    handle === 'best-sellers' ||
    handle === 'sale'
  ) {
    const sortConfig =
      handle === 'new-arrivals'
        ? { sortKey: 'CREATED_AT', reverse: true }
        : { sortKey: 'BEST_SELLING', reverse: false };

    const data = await shopifyFetch<{
      products: GraphQLNodes<RawShopifyProduct>;
    }>({
      query: GET_PRODUCTS_QUERY,
      variables: { first: 48, ...sortConfig },
    });

    let products = data.products.nodes.map(normalizeProduct);
    if (handle === 'sale') {
      products = products.filter((p) =>
        p.variants.some(
          (v) =>
            v.compareAtPrice &&
            parseFloat(v.compareAtPrice.amount) > parseFloat(v.price.amount)
        )
      );
    }

    const metaMap: Record<string, { title: string; description: string }> = {
      all: {
        title: 'All Performance Gear',
        description: 'Complete Gym Glo catalog live from Shopify.',
      },
      'new-arrivals': {
        title: 'New Arrivals',
        description: 'Newest drops added to the Gym Glo storefront.',
      },
      'best-sellers': {
        title: 'Best Sellers',
        description: 'Most-requested Gym Glo essentials.',
      },
      sale: {
        title: 'Archive & Sale',
        description: 'Markdowns and seasonal archive releases.',
      },
    };
    const meta = metaMap[handle];
    return {
      id: handle,
      handle,
      title: meta.title,
      description: meta.description,
      image: products[0]?.featuredImage || null,
      productsCount: products.length,
      products,
    };
  }

  const data = await shopifyFetch<{
    collection: (Omit<ShopifyCollection, 'products'> & {
      products: GraphQLNodes<RawShopifyProduct>;
    }) | null;
  }>({
    query: GET_COLLECTION_BY_HANDLE_QUERY,
    variables: { handle, first: 48 },
  });

  if (!data.collection) return null;

  const products = data.collection.products.nodes.map(normalizeProduct);
  return {
    ...data.collection,
    image: data.collection.image || products[0]?.featuredImage || null,
    productsCount: products.length,
    products,
  };
}

export function applyCollectionFilters(
  collection: ShopifyCollection,
  filters: CollectionFilterParams
): {
  collection: ShopifyCollection;
  facets: CollectionFacets;
  totalUnfilteredCount: number;
} {
  const allProducts = collection.products || [];
  const facets = extractCollectionFacets(allProducts);
  const filtered = filterAndSortProducts(allProducts, filters);

  return {
    collection: {
      ...collection,
      productsCount: filtered.length,
      products: filtered,
    },
    facets,
    totalUnfilteredCount: allProducts.length,
  };
}

export async function getHomeData(): Promise<{
  collections: ShopifyCollection[];
  newArrivals: ShopifyProduct[];
  bestSellers: ShopifyProduct[];
  featuredCollection: ShopifyCollection | null;
}> {
  const [collections, newestData, bestData] = await Promise.all([
    getCollections(),
    shopifyFetch<{ products: GraphQLNodes<RawShopifyProduct> }>({
      query: GET_PRODUCTS_QUERY,
      variables: { first: 8, sortKey: 'CREATED_AT', reverse: true },
    }),
    shopifyFetch<{ products: GraphQLNodes<RawShopifyProduct> }>({
      query: GET_PRODUCTS_QUERY,
      variables: { first: 8, sortKey: 'BEST_SELLING', reverse: false },
    }),
  ]);

  const newArrivals = newestData.products.nodes.map(normalizeProduct);
  const bestSellers = bestData.products.nodes.map(normalizeProduct);
  const featuredTarget =
    collections.find((c) => c.handle !== 'frontpage' && (c.description || c.image)) ||
    collections[0];

  let featuredCollection: ShopifyCollection | null = featuredTarget || null;
  if (featuredTarget) {
    const colRes = await getRawCollectionByHandle(featuredTarget.handle);
    if (colRes) featuredCollection = colRes;
  }

  return {
    collections,
    newArrivals: newArrivals.slice(0, 4),
    bestSellers: bestSellers.slice(0, 4),
    featuredCollection,
  };
}

export async function getProductByHandle(handle: string): Promise<{
  product: ShopifyProduct | null;
  related: ShopifyProduct[];
}> {
  const data = await shopifyFetch<{ product: RawShopifyProduct | null }>({
    query: GET_PRODUCT_BY_HANDLE_QUERY,
    variables: { handle },
  });

  if (!data.product) {
    return { product: null, related: [] };
  }

  const product = normalizeProduct(data.product);
  const recData = await shopifyFetch<{ productRecommendations: RawShopifyProduct[] }>({
    query: GET_PRODUCT_RECOMMENDATIONS_QUERY,
    variables: { productId: product.id },
  });

  return {
    product,
    related: (recData.productRecommendations || []).slice(0, 4).map(normalizeProduct),
  };
}

export async function searchProducts(query: string): Promise<ShopifyProduct[]> {
  const clean = query.trim();
  if (!clean) return [];
  const data = await shopifyFetch<{ search: GraphQLNodes<RawShopifyProduct> }>({
    query: SEARCH_PRODUCTS_QUERY,
    variables: { query: clean, first: 16 },
  });
  return (data.search?.nodes || []).filter((n) => Boolean(n?.id)).map(normalizeProduct);
}

export async function getCart(): Promise<ShopifyCart | null> {
  const cartId = readLocalStorage(CART_ID_STORAGE_KEY);
  if (!cartId) return null;

  const data = await shopifyFetch<{ cart: RawShopifyCart | null }>({
    query: GET_CART_QUERY,
    variables: { cartId },
  });

  if (!data.cart) {
    writeLocalStorage(CART_ID_STORAGE_KEY, null);
    return null;
  }
  return normalizeCart(data.cart);
}

export async function addCartLine(
  merchandiseId: string,
  quantity: number
): Promise<ShopifyCart> {
  const existingCartId = readLocalStorage(CART_ID_STORAGE_KEY);

  if (!existingCartId) {
    const created = await shopifyFetch<{
      cartCreate: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
    }>({
      query: CART_CREATE_MUTATION,
      variables: { input: { lines: [{ merchandiseId, quantity }] } },
    });

    if (created.cartCreate.userErrors?.length) {
      throw new Error(created.cartCreate.userErrors[0].message);
    }
    if (!created.cartCreate.cart) {
      throw new Error('Unable to create Shopify cart.');
    }
    const cart = normalizeCart(created.cartCreate.cart);
    writeLocalStorage(CART_ID_STORAGE_KEY, cart.id);
    return cart;
  }

  const added = await shopifyFetch<{
    cartLinesAdd: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
  }>({
    query: CART_LINES_ADD_MUTATION,
    variables: { cartId: existingCartId, lines: [{ merchandiseId, quantity }] },
  });

  if (added.cartLinesAdd.userErrors?.length || !added.cartLinesAdd.cart) {
    // Cart expired or invalid — create a fresh Shopify cart
    writeLocalStorage(CART_ID_STORAGE_KEY, null);
    return addCartLine(merchandiseId, quantity);
  }

  const cart = normalizeCart(added.cartLinesAdd.cart);
  writeLocalStorage(CART_ID_STORAGE_KEY, cart.id);
  return cart;
}

export async function updateCartLine(
  lineId: string,
  quantity: number
): Promise<ShopifyCart | null> {
  const cartId = readLocalStorage(CART_ID_STORAGE_KEY);
  if (!cartId) throw new Error('Cart session not found.');

  if (quantity <= 0) {
    return removeCartLines([lineId]);
  }

  const data = await shopifyFetch<{
    cartLinesUpdate: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
  }>({
    query: CART_LINES_UPDATE_MUTATION,
    variables: { cartId, lines: [{ id: lineId, quantity }] },
  });

  if (data.cartLinesUpdate.userErrors?.length) {
    throw new Error(data.cartLinesUpdate.userErrors[0].message);
  }
  return data.cartLinesUpdate.cart ? normalizeCart(data.cartLinesUpdate.cart) : null;
}

export async function removeCartLines(lineIds: string[]): Promise<ShopifyCart | null> {
  const cartId = readLocalStorage(CART_ID_STORAGE_KEY);
  if (!cartId) throw new Error('Cart session not found.');

  const data = await shopifyFetch<{
    cartLinesRemove: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
  }>({
    query: CART_LINES_REMOVE_MUTATION,
    variables: { cartId, lineIds },
  });

  if (data.cartLinesRemove.userErrors?.length) {
    throw new Error(data.cartLinesRemove.userErrors[0].message);
  }
  return data.cartLinesRemove.cart ? normalizeCart(data.cartLinesRemove.cart) : null;
}

export async function applyDiscountCode(code: string): Promise<ShopifyCart | null> {
  const cartId = readLocalStorage(CART_ID_STORAGE_KEY);
  if (!cartId) throw new Error('Add an item to your bag before applying a promo code.');

  const discountCodes = code.trim() ? [code.trim()] : [];
  const data = await shopifyFetch<{
    cartDiscountCodesUpdate: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
  }>({
    query: CART_DISCOUNT_CODES_UPDATE_MUTATION,
    variables: { cartId, discountCodes },
  });

  if (data.cartDiscountCodesUpdate.userErrors?.length) {
    throw new Error(data.cartDiscountCodesUpdate.userErrors[0].message);
  }
  return data.cartDiscountCodesUpdate.cart
    ? normalizeCart(data.cartDiscountCodesUpdate.cart)
    : null;
}

export async function getCustomerByToken(
  token?: string | null
): Promise<ShopifyCustomer | null> {
  const activeToken = token ?? readLocalStorage(CUSTOMER_TOKEN_STORAGE_KEY);
  if (!activeToken) return null;

  const data = await shopifyFetch<{
    customer: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string | null;
      acceptsMarketing: boolean;
      defaultAddress: CustomerAddress | null;
      addresses: GraphQLNodes<CustomerAddress>;
      orders: GraphQLNodes<{
        id: string;
        orderNumber: number;
        processedAt: string;
        financialStatus: string;
        fulfillmentStatus: string;
        totalPrice: { amount: string; currencyCode: string };
        lineItems: GraphQLNodes<{
          title: string;
          quantity: number;
          variant: {
            title: string;
            price: { amount: string; currencyCode: string };
            image?: { url: string } | null;
          } | null;
        }>;
      }>;
    } | null;
  }>({
    query: GET_CUSTOMER_QUERY,
    variables: { customerAccessToken: activeToken },
  });

  if (!data.customer) {
    writeLocalStorage(CUSTOMER_TOKEN_STORAGE_KEY, null);
    return null;
  }

  return {
    id: data.customer.id,
    firstName: data.customer.firstName,
    lastName: data.customer.lastName,
    email: data.customer.email,
    phone: data.customer.phone,
    acceptsMarketing: data.customer.acceptsMarketing,
    defaultAddress: data.customer.defaultAddress,
    addresses: data.customer.addresses.nodes,
    orders: data.customer.orders.nodes.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      processedAt: o.processedAt,
      financialStatus: o.financialStatus,
      fulfillmentStatus: o.fulfillmentStatus,
      totalPrice: o.totalPrice,
      lineItems: o.lineItems.nodes.map((li) => ({
        title: li.title,
        quantity: li.quantity,
        variantTitle: li.variant?.title || 'Standard',
        price: li.variant?.price || { amount: '0.00', currencyCode: 'USD' },
        imageUrl: li.variant?.image?.url || null,
      })),
    })),
  };
}

export async function loginCustomer(
  email: string,
  password: string
): Promise<ShopifyCustomer> {
  const tokenData = await shopifyFetch<{
    customerAccessTokenCreate: {
      customerAccessToken: { accessToken: string } | null;
      customerUserErrors: Array<{ message: string }>;
    };
  }>({
    query: CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION,
    variables: { input: { email, password } },
  });

  const userError = tokenData.customerAccessTokenCreate.customerUserErrors?.[0]?.message;
  const accessToken = tokenData.customerAccessTokenCreate.customerAccessToken?.accessToken;
  if (!accessToken) {
    throw new Error(userError || 'Invalid email or password.');
  }

  writeLocalStorage(CUSTOMER_TOKEN_STORAGE_KEY, accessToken);
  const customer = await getCustomerByToken(accessToken);
  if (!customer) {
    throw new Error('Unable to load customer profile.');
  }
  return customer;
}

export async function registerCustomer(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  acceptsMarketing: boolean;
}): Promise<ShopifyCustomer> {
  const created = await shopifyFetch<{
    customerCreate: {
      customer: { id: string } | null;
      customerUserErrors: Array<{ message: string }>;
    };
  }>({
    query: CUSTOMER_CREATE_MUTATION,
    variables: { input },
  });

  if (created.customerCreate.customerUserErrors?.length) {
    throw new Error(created.customerCreate.customerUserErrors[0].message);
  }

  return loginCustomer(input.email, input.password);
}

export function logoutCustomer(): void {
  writeLocalStorage(CUSTOMER_TOKEN_STORAGE_KEY, null);
}

export async function addCustomerAddress(
  address: Omit<CustomerAddress, 'id'>
): Promise<ShopifyCustomer | null> {
  const token = readLocalStorage(CUSTOMER_TOKEN_STORAGE_KEY);
  if (!token) throw new Error('Sign in required.');

  const res = await shopifyFetch<{
    customerAddressCreate: {
      customerUserErrors: Array<{ message: string }>;
    };
  }>({
    query: CUSTOMER_ADDRESS_CREATE_MUTATION,
    variables: { customerAccessToken: token, address },
  });

  if (res.customerAddressCreate.customerUserErrors?.length) {
    throw new Error(res.customerAddressCreate.customerUserErrors[0].message);
  }

  return getCustomerByToken(token);
}

export async function deleteCustomerAddress(
  addressId: string
): Promise<ShopifyCustomer | null> {
  const token = readLocalStorage(CUSTOMER_TOKEN_STORAGE_KEY);
  if (!token) throw new Error('Sign in required.');

  const res = await shopifyFetch<{
    customerAddressDelete: {
      customerUserErrors: Array<{ message: string }>;
    };
  }>({
    query: CUSTOMER_ADDRESS_DELETE_MUTATION,
    variables: { customerAccessToken: token, id: addressId },
  });

  if (res.customerAddressDelete.customerUserErrors?.length) {
    throw new Error(res.customerAddressDelete.customerUserErrors[0].message);
  }

  return getCustomerByToken(token);
}

export function subscribeNewsletter(email: string): { email: string; subscribed: boolean } {
  const clean = email.trim().toLowerCase();
  writeLocalStorage(NEWSLETTER_STORAGE_KEY, clean);
  return { email: clean, subscribed: true };
}
