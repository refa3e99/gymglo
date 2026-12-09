import { isShopifyConfigured, shopifyFetch } from '../src/lib/shopify/client';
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
  GET_CART_QUERY,
  GET_COLLECTIONS_QUERY,
  GET_COLLECTION_BY_HANDLE_QUERY,
  GET_CUSTOMER_QUERY,
  GET_PRODUCTS_QUERY,
  GET_PRODUCT_BY_HANDLE_QUERY,
  GET_PRODUCT_RECOMMENDATIONS_QUERY,
  SEARCH_PRODUCTS_QUERY,
} from './shopifyGraphqlOps';
import { previewStore } from './shopifyPreviewStore';
import type {
  CustomerAddress,
  ShopifyCart,
  ShopifyCollection,
  ShopifyCustomer,
  ShopifyProduct,
} from '../src/lib/shopify/types';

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

function isNetworkOrUpstreamUnavailable(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('fetch failed') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('TimeoutError') ||
    msg.includes('HTTP 401') ||
    msg.includes('HTTP 403') ||
    msg.includes('HTTP 404')
  );
}

let lastShopifyError: string | null = null;

export function getLastShopifyError(): string | null {
  return lastShopifyError;
}

export function clearLastShopifyError(): void {
  lastShopifyError = null;
}

async function withPreviewFallback<T>(
  operation: () => Promise<T>,
  fallback: () => T,
  label: string
): Promise<T> {
  try {
    const res = await operation();
    lastShopifyError = null;
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    lastShopifyError = `${label}: ${message}`;
    if (isNetworkOrUpstreamUnavailable(err)) {
      console.warn(`[Shopify Fallback -> Preview] ${label}:`, message);
      return fallback();
    }
    throw err;
  }
}

interface RawShopifyCollection extends Omit<ShopifyCollection, 'products'> {
  products?: GraphQLNodes<{ featuredImage?: ShopifyCollection['image'] }>;
}

export async function getCollections(): Promise<{
  collections: ShopifyCollection[];
  mode: 'shopify' | 'preview';
}> {
  if (!isShopifyConfigured()) {
    return { collections: previewStore.getCollections(), mode: 'preview' };
  }

  return withPreviewFallback<{
    collections: ShopifyCollection[];
    mode: 'shopify' | 'preview';
  }>(
    async () => {
      const data = await shopifyFetch<{
        collections: GraphQLNodes<RawShopifyCollection>;
      }>({
        query: GET_COLLECTIONS_QUERY,
        variables: { first: 20 },
      });
      const collections: ShopifyCollection[] = data.collections.nodes.map((col) => ({
        id: col.id,
        handle: col.handle,
        title: col.title,
        description: col.description,
        image: col.image || col.products?.nodes?.[0]?.featuredImage || null,
      }));
      return { collections, mode: 'shopify' as const };
    },
    () => ({ collections: previewStore.getCollections(), mode: 'preview' as const }),
    'getCollections'
  );
}

export async function getCollectionByHandle(handle: string): Promise<{
  collection: ShopifyCollection | null;
  mode: 'shopify' | 'preview';
}> {
  if (!isShopifyConfigured()) {
    return { collection: previewStore.getCollectionByHandle(handle), mode: 'preview' };
  }

  return withPreviewFallback<{
    collection: ShopifyCollection | null;
    mode: 'shopify' | 'preview';
  }>(
    async () => {
      if (handle === 'all' || handle === 'new-arrivals' || handle === 'best-sellers' || handle === 'sale') {
        const sortConfig =
          handle === 'new-arrivals'
            ? { sortKey: 'CREATED_AT', reverse: true }
            : handle === 'best-sellers'
            ? { sortKey: 'BEST_SELLING', reverse: false }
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
          collection: {
            id: handle,
            handle,
            title: meta.title,
            description: meta.description,
            image: products[0]?.featuredImage || null,
            productsCount: products.length,
            products,
          },
          mode: 'shopify' as const,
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

      if (!data.collection) {
        return { collection: null, mode: 'shopify' as const };
      }

      const products = data.collection.products.nodes.map(normalizeProduct);
      return {
        collection: {
          ...data.collection,
          image: data.collection.image || products[0]?.featuredImage || null,
          productsCount: products.length,
          products,
        },
        mode: 'shopify' as const,
      };
    },
    () => ({ collection: previewStore.getCollectionByHandle(handle), mode: 'preview' as const }),
    `getCollectionByHandle(${handle})`
  );
}

export async function getHomeData(): Promise<{
  mode: 'shopify' | 'preview';
  collections: ShopifyCollection[];
  newArrivals: ShopifyProduct[];
  bestSellers: ShopifyProduct[];
  featuredCollection: ShopifyCollection | null;
}> {
  const previewFallback = () => {
    const all = previewStore.getAllProducts();
    return {
      mode: 'preview' as const,
      collections: previewStore.getCollections(),
      newArrivals: all.filter((p) => p.tags.includes('new-arrival')).slice(0, 4),
      bestSellers: all.filter((p) => p.tags.includes('best-seller')).slice(0, 4),
      featuredCollection: previewStore.getCollectionByHandle('training'),
    };
  };

  if (!isShopifyConfigured()) {
    return previewFallback();
  }

  return withPreviewFallback<{
    mode: 'shopify' | 'preview';
    collections: ShopifyCollection[];
    newArrivals: ShopifyProduct[];
    bestSellers: ShopifyProduct[];
    featuredCollection: ShopifyCollection | null;
  }>(
    async () => {
      const [{ collections, mode }, newestData, bestData] = await Promise.all([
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
        const colRes = await getCollectionByHandle(featuredTarget.handle);
        if (colRes.collection) featuredCollection = colRes.collection;
      }

      return {
        mode,
        collections,
        newArrivals: newArrivals.slice(0, 4),
        bestSellers: bestSellers.slice(0, 4),
        featuredCollection,
      };
    },
    previewFallback,
    'getHomeData'
  );
}

export async function getProductByHandle(handle: string): Promise<{
  product: ShopifyProduct | null;
  related: ShopifyProduct[];
  mode: 'shopify' | 'preview';
}> {
  const previewFallback = () => {
    const product = previewStore.getProductByHandle(handle);
    return {
      product,
      related: product ? previewStore.getRelatedProducts(product) : [],
      mode: 'preview' as const,
    };
  };

  if (!isShopifyConfigured()) {
    return previewFallback();
  }

  return withPreviewFallback<{
    product: ShopifyProduct | null;
    related: ShopifyProduct[];
    mode: 'shopify' | 'preview';
  }>(
    async () => {
      const data = await shopifyFetch<{ product: RawShopifyProduct | null }>({
        query: GET_PRODUCT_BY_HANDLE_QUERY,
        variables: { handle },
      });

      if (!data.product) {
        return { product: null, related: [], mode: 'shopify' as const };
      }

      const product = normalizeProduct(data.product);
      const recData = await shopifyFetch<{ productRecommendations: RawShopifyProduct[] }>({
        query: GET_PRODUCT_RECOMMENDATIONS_QUERY,
        variables: { productId: product.id },
      });

      return {
        product,
        related: (recData.productRecommendations || []).slice(0, 4).map(normalizeProduct),
        mode: 'shopify' as const,
      };
    },
    previewFallback,
    `getProductByHandle(${handle})`
  );
}

export async function searchProducts(query: string): Promise<{
  products: ShopifyProduct[];
  mode: 'shopify' | 'preview';
}> {
  if (!isShopifyConfigured()) {
    return { products: previewStore.searchProducts(query), mode: 'preview' };
  }

  return withPreviewFallback<{
    products: ShopifyProduct[];
    mode: 'shopify' | 'preview';
  }>(
    async () => {
      const data = await shopifyFetch<{ search: GraphQLNodes<RawShopifyProduct> }>({
        query: SEARCH_PRODUCTS_QUERY,
        variables: { query, first: 16 },
      });

      return {
        products: (data.search?.nodes || []).filter((n) => Boolean(n?.id)).map(normalizeProduct),
        mode: 'shopify' as const,
      };
    },
    () => ({ products: previewStore.searchProducts(query), mode: 'preview' as const }),
    'searchProducts'
  );
}

export async function getCart(cartId?: string | null): Promise<ShopifyCart | null> {
  if (!cartId) return null;
  if (!isShopifyConfigured() || cartId.includes('preview_')) {
    return previewStore.getCart(cartId);
  }

  return withPreviewFallback(
    async () => {
      const data = await shopifyFetch<{ cart: RawShopifyCart | null }>({
        query: GET_CART_QUERY,
        variables: { cartId },
      });
      return data.cart ? normalizeCart(data.cart) : null;
    },
    () => previewStore.getCart(cartId),
    'getCart'
  );
}

export async function addCartLine(
  cartId: string | null | undefined,
  merchandiseId: string,
  quantity: number
): Promise<ShopifyCart> {
  const isPreviewVariant = /\/ProductVariant\/100\d{2}$/.test(merchandiseId);
  if (!isShopifyConfigured() || isPreviewVariant) {
    return previewStore.addCartLine(cartId, merchandiseId, quantity);
  }

  return withPreviewFallback(
    async () => {
      if (!cartId) {
        const created = await shopifyFetch<{
          cartCreate: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
        }>({
          query: CART_CREATE_MUTATION,
          variables: { input: { lines: [{ merchandiseId, quantity }] } },
        });
        if (created.cartCreate.userErrors?.length) {
          throw new Error(created.cartCreate.userErrors[0].message);
        }
        if (!created.cartCreate.cart) throw new Error('Unable to create Shopify cart');
        return normalizeCart(created.cartCreate.cart);
      }

      const added = await shopifyFetch<{
        cartLinesAdd: { cart: RawShopifyCart | null; userErrors: Array<{ message: string }> };
      }>({
        query: CART_LINES_ADD_MUTATION,
        variables: { cartId, lines: [{ merchandiseId, quantity }] },
      });

      if (added.cartLinesAdd.userErrors?.length || !added.cartLinesAdd.cart) {
        return addCartLine(null, merchandiseId, quantity);
      }

      return normalizeCart(added.cartLinesAdd.cart);
    },
    () => previewStore.addCartLine(cartId, merchandiseId, quantity),
    'addCartLine'
  );
}

export async function updateCartLine(
  cartId: string,
  lineId: string,
  quantity: number
): Promise<ShopifyCart | null> {
  if (!isShopifyConfigured() || cartId.includes('preview_')) {
    return previewStore.updateCartLine(cartId, lineId, quantity);
  }

  if (quantity <= 0) {
    return removeCartLines(cartId, [lineId]);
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

export async function removeCartLines(cartId: string, lineIds: string[]): Promise<ShopifyCart | null> {
  if (!isShopifyConfigured() || cartId.includes('preview_')) {
    return previewStore.removeCartLines(cartId, lineIds);
  }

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

export async function applyDiscountCode(cartId: string, code: string): Promise<ShopifyCart | null> {
  if (!isShopifyConfigured() || cartId.includes('preview_')) {
    return previewStore.applyDiscountCode(cartId, code);
  }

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
  return data.cartDiscountCodesUpdate.cart ? normalizeCart(data.cartDiscountCodesUpdate.cart) : null;
}

export async function loginCustomer(
  email: string,
  password: string
): Promise<{ token: string; customer: ShopifyCustomer } | null> {
  if (!isShopifyConfigured()) {
    return previewStore.loginCustomer(email, password);
  }

  return withPreviewFallback(
    async () => {
      const tokenData = await shopifyFetch<{
        customerAccessTokenCreate: {
          customerAccessToken: { accessToken: string } | null;
          customerUserErrors: Array<{ message: string }>;
        };
      }>({
        query: CUSTOMER_ACCESS_TOKEN_CREATE_MUTATION,
        variables: { input: { email, password } },
      });

      const accessToken = tokenData.customerAccessTokenCreate.customerAccessToken?.accessToken;
      if (!accessToken) return null;

      const customer = await getCustomerByToken(accessToken);
      if (!customer) return null;
      return { token: accessToken, customer };
    },
    () => previewStore.loginCustomer(email, password),
    'loginCustomer'
  );
}

export async function registerCustomer(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  acceptsMarketing: boolean;
}): Promise<{ token: string; customer: ShopifyCustomer } | { error: string }> {
  if (!isShopifyConfigured()) {
    return previewStore.registerCustomer(input);
  }

  return withPreviewFallback(
    async () => {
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
        return { error: created.customerCreate.customerUserErrors[0].message };
      }

      const signedIn = await loginCustomer(input.email, input.password);
      if (!signedIn) {
        return { error: 'Account created, please sign in.' };
      }
      return signedIn;
    },
    () => previewStore.registerCustomer(input),
    'registerCustomer'
  );
}

export async function getCustomerByToken(token?: string | null): Promise<ShopifyCustomer | null> {
  if (!token) return null;
  if (!isShopifyConfigured()) {
    return previewStore.getCustomerByToken(token);
  }

  return withPreviewFallback(
    async () => {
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
        variables: { customerAccessToken: token },
      });

      if (!data.customer) return null;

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
    },
    () => previewStore.getCustomerByToken(token),
    'getCustomerByToken'
  );
}

export async function logoutCustomer(token?: string | null): Promise<void> {
  previewStore.logoutCustomer(token);
}

export async function addCustomerAddress(
  token: string,
  address: Omit<CustomerAddress, 'id'>
): Promise<ShopifyCustomer | null> {
  if (!isShopifyConfigured()) {
    return previewStore.addCustomerAddress(token, address);
  }

  return withPreviewFallback(
    async () => {
      await shopifyFetch({
        query: CUSTOMER_ADDRESS_CREATE_MUTATION,
        variables: { customerAccessToken: token, address },
      });
      return getCustomerByToken(token);
    },
    () => previewStore.addCustomerAddress(token, address),
    'addCustomerAddress'
  );
}

export async function deleteCustomerAddress(
  token: string,
  addressId: string
): Promise<ShopifyCustomer | null> {
  if (!isShopifyConfigured()) {
    return previewStore.deleteCustomerAddress(token, addressId);
  }

  return withPreviewFallback(
    async () => {
      await shopifyFetch({
        query: CUSTOMER_ADDRESS_DELETE_MUTATION,
        variables: { customerAccessToken: token, id: addressId },
      });
      return getCustomerByToken(token);
    },
    () => previewStore.deleteCustomerAddress(token, addressId),
    'deleteCustomerAddress'
  );
}

export async function subscribeNewsletter(email: string): Promise<{ email: string; subscribed: boolean }> {
  return previewStore.subscribeNewsletter(email);
}
