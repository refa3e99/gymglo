import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { getShopifyConfig, isShopifyConfigured } from './src/lib/shopify/client';
import { extractCollectionFacets, filterAndSortProducts } from './src/lib/utils/commerce';
import type { CollectionSortKey } from './src/lib/shopify/types';
import {
  addressSchema,
  cartAddLineSchema,
  cartRemoveLineSchema,
  cartUpdateLineSchema,
  discountCodeSchema,
  loginSchema,
  newsletterSchema,
  registerSchema,
} from './src/lib/validations/schemas';
import * as shopifyService from './server/shopifyService';

const PORT = Number(process.env.PORT || 3000);
const COOKIE_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const CART_COOKIE = 'gg_cart_id';
const CUSTOMER_COOKIE = 'gg_customer_token';

function signValue(raw: string): string {
  const sig = crypto.createHmac('sha256', COOKIE_SECRET).update(raw).digest('base64url');
  return `${raw}.${sig}`;
}

function verifySignedValue(signed: string | undefined): string | null {
  if (!signed) return null;
  const idx = signed.lastIndexOf('.');
  if (idx <= 0) return null;
  const raw = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = crypto.createHmac('sha256', COOKIE_SECRET).update(raw).digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length) return null;
  if (!crypto.timingSafeEqual(bufA, bufB)) return null;
  return raw;
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = decodeURIComponent(part.slice(0, eq).trim());
    const val = decodeURIComponent(part.slice(eq + 1).trim());
    result[key] = val;
  }
  return result;
}

function isSecureRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return req.secure || proto === 'https';
}

function setHttpOnlyCookie(req: Request, res: Response, name: string, value: string, maxAgeSec = 2592000) {
  const signed = signValue(value);
  const encoded = `${encodeURIComponent(name)}=${encodeURIComponent(signed)}`;
  const attrs = isSecureRequest(req)
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.append('Set-Cookie', `${encoded}; ${attrs}`);
}

function clearHttpOnlyCookie(req: Request, res: Response, name: string) {
  const encoded = `${encodeURIComponent(name)}=`;
  const attrs = isSecureRequest(req)
    ? 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.append('Set-Cookie', `${encoded}; ${attrs}`);
}

function verifyMutationOrigin(req: Request, res: Response, next: NextFunction) {
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'GymGloStorefront' || customHeader === 'XMLHttpRequest') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }

  res.status(403).json({ error: 'Invalid request origin.' });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    const cfg = getShopifyConfig();
    res.json({
      ok: true,
      mode: isShopifyConfigured() ? 'shopify' : 'preview',
      configuredDomain: cfg?.storeDomain || null,
      tokenType: cfg?.tokenType || null,
      apiVersion: cfg?.apiVersion || null,
      lastShopifyError: shopifyService.getLastShopifyError(),
    });
  });

  app.get('/api/storefront/home', async (_req, res) => {
    try {
      const data = await shopifyService.getHomeData();
      res.json(data);
    } catch (error) {
      console.error('Home data error:', error);
      res.status(502).json({ error: 'Unable to load storefront homepage data.' });
    }
  });

  app.get('/api/storefront/collections', async (_req, res) => {
    try {
      const data = await shopifyService.getCollections();
      res.json(data);
    } catch (error) {
      console.error('Collections error:', error);
      res.status(502).json({ error: 'Unable to load collections.' });
    }
  });

  app.get('/api/storefront/collections/:handle', async (req, res) => {
    try {
      const { handle } = req.params;
      const { collection, mode } = await shopifyService.getCollectionByHandle(handle);
      if (!collection) {
        res.status(404).json({ error: 'Collection not found.' });
        return;
      }

      const allProducts = collection.products || [];
      const facets = extractCollectionFacets(allProducts);

      const parseList = (val: unknown): string[] | undefined => {
        if (!val) return undefined;
        const raw = Array.isArray(val) ? val.join(',') : String(val);
        const list = raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        return list.length > 0 ? list : undefined;
      };

      const sortParam = String(req.query.sort || 'featured') as CollectionSortKey;
      const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
      const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
      const availability = req.query.availability === 'in-stock' ? 'in-stock' : 'all';

      const filteredProducts = filterAndSortProducts(allProducts, {
        category: parseList(req.query.category),
        size: parseList(req.query.size),
        color: parseList(req.query.color),
        gender: parseList(req.query.gender),
        availability,
        minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
        maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
        sort: sortParam,
      });

      res.json({
        mode,
        collection: {
          ...collection,
          products: filteredProducts,
          productsCount: filteredProducts.length,
        },
        facets,
        totalUnfilteredCount: allProducts.length,
      });
    } catch (error) {
      console.error('Collection detail error:', error);
      res.status(502).json({ error: 'Unable to load collection.' });
    }
  });

  app.get('/api/storefront/products/:handle', async (req, res) => {
    try {
      const { handle } = req.params;
      const data = await shopifyService.getProductByHandle(handle);
      if (!data.product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json(data);
    } catch (error) {
      console.error('Product detail error:', error);
      res.status(502).json({ error: 'Unable to load product.' });
    }
  });

  app.get('/api/storefront/search', async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      const data = await shopifyService.searchProducts(q);
      res.json({ ...data, query: q });
    } catch (error) {
      console.error('Search error:', error);
      res.status(502).json({ error: 'Search failed.' });
    }
  });

  // Shopping Cart API (HTTP-only signed cookie persistence)
  app.get('/api/cart', async (req, res) => {
    try {
      const cookies = parseCookies(req);
      const cartId = verifySignedValue(cookies[CART_COOKIE]);
      const cart = await shopifyService.getCart(cartId);
      res.json({ cart });
    } catch (error) {
      console.error('Get cart error:', error);
      res.status(502).json({ error: 'Unable to fetch cart.' });
    }
  });

  app.post('/api/cart/lines', verifyMutationOrigin, async (req, res) => {
    try {
      const parsed = cartAddLineSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid cart item.' });
        return;
      }

      const cookies = parseCookies(req);
      const existingCartId = verifySignedValue(cookies[CART_COOKIE]);
      const cart = await shopifyService.addCartLine(
        existingCartId,
        parsed.data.merchandiseId,
        parsed.data.quantity
      );
      setHttpOnlyCookie(req, res, CART_COOKIE, cart.id);
      res.json({ cart });
    } catch (error) {
      console.error('Add cart line error:', error);
      res.status(502).json({ error: 'Unable to add item to bag.' });
    }
  });

  app.patch('/api/cart/lines', verifyMutationOrigin, async (req, res) => {
    try {
      const parsed = cartUpdateLineSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid quantity.' });
        return;
      }

      const cookies = parseCookies(req);
      const cartId = verifySignedValue(cookies[CART_COOKIE]);
      if (!cartId) {
        res.status(404).json({ error: 'Active cart session not found.' });
        return;
      }

      const cart = await shopifyService.updateCartLine(
        cartId,
        parsed.data.lineId,
        parsed.data.quantity
      );
      if (!cart) {
        clearHttpOnlyCookie(req, res, CART_COOKIE);
        res.status(404).json({ error: 'Cart expired.' });
        return;
      }
      res.json({ cart });
    } catch (error) {
      console.error('Update cart line error:', error);
      res.status(502).json({ error: 'Unable to update item quantity.' });
    }
  });

  app.delete('/api/cart/lines', verifyMutationOrigin, async (req, res) => {
    try {
      const parsed = cartRemoveLineSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid removal request.' });
        return;
      }

      const cookies = parseCookies(req);
      const cartId = verifySignedValue(cookies[CART_COOKIE]);
      if (!cartId) {
        res.status(404).json({ error: 'Active cart session not found.' });
        return;
      }

      const cart = await shopifyService.removeCartLines(cartId, parsed.data.lineIds);
      res.json({ cart });
    } catch (error) {
      console.error('Remove cart line error:', error);
      res.status(502).json({ error: 'Unable to remove item.' });
    }
  });

  app.post('/api/cart/discount', verifyMutationOrigin, async (req, res) => {
    try {
      const parsed = discountCodeSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid discount code.' });
        return;
      }

      const cookies = parseCookies(req);
      const cartId = verifySignedValue(cookies[CART_COOKIE]);
      if (!cartId) {
        res.status(404).json({ error: 'Add an item to your bag before applying a promo code.' });
        return;
      }

      const cart = await shopifyService.applyDiscountCode(cartId, parsed.data.code);
      res.json({ cart });
    } catch (error) {
      console.error('Discount code error:', error);
      res.status(502).json({ error: 'Unable to apply discount code.' });
    }
  });

  // Newsletter Subscription
  app.post('/api/newsletter', verifyMutationOrigin, async (req, res) => {
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email.' });
      return;
    }

    const result = await shopifyService.subscribeNewsletter(parsed.data.email);
    res.json(result);
  });

  // Customer Accounts API
  app.get('/api/account', async (req, res) => {
    try {
      const cookies = parseCookies(req);
      const token = verifySignedValue(cookies[CUSTOMER_COOKIE]);
      const customer = await shopifyService.getCustomerByToken(token);
      res.json({ customer });
    } catch (error) {
      console.error('Account fetch error:', error);
      res.status(502).json({ error: 'Unable to load customer profile.' });
    }
  });

  app.post('/api/account/login', verifyMutationOrigin, async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials.' });
        return;
      }

      const result = await shopifyService.loginCustomer(parsed.data.email, parsed.data.password);
      if (!result) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      setHttpOnlyCookie(req, res, CUSTOMER_COOKIE, result.token);
      res.json({ customer: result.customer });
    } catch (error) {
      console.error('Login error:', error);
      res.status(502).json({ error: 'Unable to sign in.' });
    }
  });

  app.post('/api/account/register', verifyMutationOrigin, async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration.' });
        return;
      }

      const result = await shopifyService.registerCustomer({
        ...parsed.data,
        acceptsMarketing: parsed.data.acceptsMarketing ?? true,
      });
      if ('error' in result) {
        res.status(400).json({ error: result.error });
        return;
      }

      setHttpOnlyCookie(req, res, CUSTOMER_COOKIE, result.token);
      res.status(201).json({ customer: result.customer });
    } catch (error) {
      console.error('Register error:', error);
      res.status(502).json({ error: 'Unable to create account.' });
    }
  });

  app.post('/api/account/logout', verifyMutationOrigin, async (req, res) => {
    const cookies = parseCookies(req);
    const token = verifySignedValue(cookies[CUSTOMER_COOKIE]);
    await shopifyService.logoutCustomer(token);
    clearHttpOnlyCookie(req, res, CUSTOMER_COOKIE);
    res.json({ ok: true });
  });

  app.post('/api/account/addresses', verifyMutationOrigin, async (req, res) => {
    try {
      const cookies = parseCookies(req);
      const token = verifySignedValue(cookies[CUSTOMER_COOKIE]);
      if (!token) {
        res.status(401).json({ error: 'Sign in required.' });
        return;
      }

      const parsed = addressSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid address.' });
        return;
      }

      const customer = await shopifyService.addCustomerAddress(token, parsed.data);
      if (!customer) {
        res.status(401).json({ error: 'Session expired.' });
        return;
      }
      res.json({ customer });
    } catch (error) {
      console.error('Add address error:', error);
      res.status(502).json({ error: 'Unable to save address.' });
    }
  });

  app.delete('/api/account/addresses/:id', verifyMutationOrigin, async (req, res) => {
    try {
      const cookies = parseCookies(req);
      const token = verifySignedValue(cookies[CUSTOMER_COOKIE]);
      if (!token) {
        res.status(401).json({ error: 'Sign in required.' });
        return;
      }

      const customer = await shopifyService.deleteCustomerAddress(
        token,
        decodeURIComponent(req.params.id)
      );
      if (!customer) {
        res.status(401).json({ error: 'Session expired.' });
        return;
      }
      res.json({ customer });
    } catch (error) {
      console.error('Delete address error:', error);
      res.status(502).json({ error: 'Unable to remove address.' });
    }
  });

  // SEO: XML Sitemap & robots.txt
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /cart\nDisallow: /checkout\nSitemap: ${origin}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', async (req, res) => {
    try {
      const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      const [{ collections }, allCol] = await Promise.all([
        shopifyService.getCollections(),
        shopifyService.getCollectionByHandle('all'),
      ]);

      const urls = [
        '/',
        '/collections',
        ...collections.map((c) => `/collections/${c.handle}`),
        ...(allCol.collection?.products || []).map((p) => `/products/${p.handle}`),
      ];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${origin}${u}</loc>
    <changefreq>daily</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;
      res.type('application/xml').send(xml);
    } catch (error) {
      console.error('Sitemap error:', error);
      res.status(500).send('Unable to generate sitemap');
    }
  });

  // Frontend Vite / Static Hosting
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(htmlPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gym Glo storefront listening on http://localhost:${PORT}`);
  });
}

startServer();
