import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PHP_PORT = 8081;
const PHP_API_DIR = path.resolve(__dirname, 'php_app', 'api');
const LEGACY_HTML_DIR = path.resolve(__dirname, 'php_app');
const FALLBACK_STORE_PATH = path.resolve(__dirname, 'data', 'fallback_store.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'MAMA_MBOGA_NODE_SESS';

interface ProductRecord {
  id: number;
  slug: string;
  name: string;
  category: string;
  unit: string;
  price_kes: number;
  stock_qty: number;
  origin: string;
  harvest_note: string;
  description: string;
  image_url: string;
  rollover_image_url: string;
  is_featured: boolean;
}

interface UserRecord {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  estate: string;
  password_hash: string;
  created_at: string;
}

interface OrderRecord {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_notes: string;
  payment_method: string;
  subtotal_kes: number;
  delivery_fee_kes: number;
  total_kes: number;
  status: string;
  items: Array<{
    product_id: number;
    product_name: string;
    unit_price_kes: number;
    quantity: number;
    line_total_kes: number;
  }>;
  created_at: string;
}

interface FallbackStore {
  users: UserRecord[];
  products: ProductRecord[];
  orders: OrderRecord[];
}

const DEFAULT_PRODUCTS: ProductRecord[] = [
  {
    id: 1,
    slug: 'sukuma-wiki-spinach-bundle',
    name: 'Sukuma Wiki & Baby Spinach Duo',
    category: 'Leafy Greens',
    unit: '2 Tied Bunches (approx. 600g)',
    price_kes: 90,
    stock_qty: 48,
    origin: 'Limuru Highland Farms',
    harvest_note: 'Picked at 5:30 AM · Mist-washed & twine-tied',
    description:
      'Crisp, tender collard greens paired with broad-leaf baby spinach harvested before sunrise in Limuru. Free from harsh surface residues and ready for quick sautéing with onions and tomatoes.',
    image_url: '/src/assets/images/prod_sukuma_spinach_1797357214331.jpg',
    rollover_image_url: '/assets/botanical/rollover_greens.svg',
    is_featured: true,
  },
  {
    id: 2,
    slug: 'vine-tomatoes-red-onions',
    name: 'Ripe Vine Tomatoes & Red Onions',
    category: 'Daily Staples',
    unit: '1 kg Tomatoes + 500g Onions',
    price_kes: 240,
    stock_qty: 62,
    origin: 'Loitoktok & Kajiado',
    harvest_note: 'Sun-ripened · Firm flesh for rich stews',
    description:
      'Sweet, juicy Loitoktok salad and cooking tomatoes paired with pungent purple-red Kenyan onions. Hand-sorted by our market mama for balanced acidity and zero bruising.',
    image_url: '/src/assets/images/prod_tomatoes_onions_1797357215773.jpg',
    rollover_image_url: '/assets/botanical/rollover_tomatoes.svg',
    is_featured: true,
  },
  {
    id: 3,
    slug: 'creamy-hass-avocados',
    name: 'Muranga Creamy Hass Avocados',
    category: 'Fruits',
    unit: 'Pack of 4 Medium Fruits',
    price_kes: 180,
    stock_qty: 35,
    origin: 'Muranga County',
    harvest_note: 'High-oil dry matter · Ready in 1-2 days',
    description:
      'Export-grade Muranga Hass avocados with rich, nutty green flesh. Selected across two ripeness stages so two are ready to slice today and two ripen gently on your kitchen counter.',
    image_url: '/src/assets/images/prod_hass_avocado_1797357215964.jpg',
    rollover_image_url: '/assets/botanical/rollover_avocado.svg',
    is_featured: true,
  },
  {
    id: 4,
    slug: 'sweet-bananas-apple-mangoes',
    name: 'Sweet Ndizi & Apple Mangoes',
    category: 'Fruits',
    unit: '1 Banana Hand + 2 Mangoes',
    price_kes: 220,
    stock_qty: 40,
    origin: 'Kisii & Makueni',
    harvest_note: 'Tree-ripened · Naturally sweet',
    description:
      'Golden Kisii sweet bananas matched with fragrant Makueni apple mangoes. Zero artificial ripening agents—picked just as the natural sugars peak for breakfast bowls and snacking.',
    image_url: '/src/assets/images/prod_sweet_bananas_mangoes_1797357215743.jpg',
    rollover_image_url: '/assets/botanical/rollover_fruits.svg',
    is_featured: true,
  },
  {
    id: 5,
    slug: 'dhania-ginger-garlic-chili-kit',
    name: 'Aromatic Kitchen Starter Kit',
    category: 'Herbs & Spices',
    unit: 'Dhania + Ginger + Garlic + Chilies',
    price_kes: 160,
    stock_qty: 54,
    origin: 'Naivasha & Meru',
    harvest_note: 'Root-intact coriander · High-aroma roots',
    description:
      "Every Kenyan kitchen essential in one bundle: root-intact Naivasha dhania that stays crisp for days, plump Meru ginger, purple garlic bulbs, and fiery red bird's eye chilies.",
    image_url: '/src/assets/images/prod_dhania_ginger_garlic_1797357216728.jpg',
    rollover_image_url: '/assets/botanical/rollover_herbs.svg',
    is_featured: true,
  },
  {
    id: 6,
    slug: 'kikapu-family-weekly-basket',
    name: 'Kikapu Weekly Family Basket',
    category: 'Family Baskets',
    unit: 'Curated 7 kg Produce Box',
    price_kes: 1250,
    stock_qty: 20,
    origin: 'Kiambu, Kajiado & Muranga',
    harvest_note: 'Complete weekly household refill',
    description:
      'Our signature Mama Mboga woven market selection packed for a week of home cooking: sukuma wiki, spinach, 2 kg tomatoes, 1 kg red onions, 4 Hass avocados, dhania, and chilies.',
    image_url: '/src/assets/images/hero_mama_mboga_harvest_1797357215770.jpg',
    rollover_image_url: '/assets/botanical/rollover_basket.svg',
    is_featured: true,
  },
  {
    id: 7,
    slug: 'kinangop-irish-potatoes',
    name: 'Kinangop Red-Skin Irish Potatoes',
    category: 'Roots & Tubers',
    unit: '2 kg Washed Bag',
    price_kes: 190,
    stock_qty: 45,
    origin: 'Nyandarua Kinangop',
    harvest_note: 'Starchy high-dry-matter · Ideal for mash & chips',
    description:
      'Firm, earthy Nyandarua red-skin potatoes brushed clean of highland soil. Naturally creamy when boiled or mashed, and crisp golden when roasted or sliced.',
    image_url: '/assets/botanical/prod_potatoes.svg',
    rollover_image_url: '/assets/botanical/rollover_potatoes.svg',
    is_featured: false,
  },
  {
    id: 8,
    slug: 'nyeri-ndengu-nyayo-beans',
    name: 'Sorted Ndengu & Nyayo Beans',
    category: 'Legumes & Grains',
    unit: '1 kg Stone-Free Pack',
    price_kes: 260,
    stock_qty: 38,
    origin: 'Embu & Kirinyaga',
    harvest_note: 'Hand-winnowed · Fast-cooking season crop',
    description:
      'Carefully hand-sorted green grams (ndengu) and speckled Nyayo beans from the current harvest season. Clean, uniform, and ready to soak without tedious stone picking.',
    image_url: '/assets/botanical/prod_legumes.svg',
    rollover_image_url: '/assets/botanical/rollover_legumes.svg',
    is_featured: false,
  },
];

let phpProcess: ChildProcess | null = null;
let phpMysqlActive = false;

function readFallbackStore(): FallbackStore {
  const dir = path.dirname(FALLBACK_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(FALLBACK_STORE_PATH)) {
    const initial: FallbackStore = { users: [], products: DEFAULT_PRODUCTS, orders: [] };
    fs.writeFileSync(FALLBACK_STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(FALLBACK_STORE_PATH, 'utf8')) as Partial<FallbackStore>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : DEFAULT_PRODUCTS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
  } catch {
    return { users: [], products: DEFAULT_PRODUCTS, orders: [] };
  }
}

function writeFallbackStore(store: FallbackStore): void {
  const dir = path.dirname(FALLBACK_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(FALLBACK_STORE_PATH, JSON.stringify(store, null, 2));
}

function hashPasswordNode(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordNode(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function signSessionToken(userId: number): string {
  const payload = String(userId);
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): number | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [userIdStr, sigHex] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(userIdStr).digest('hex');
  const sigBuf = Buffer.from(sigHex, 'hex');
  const expBuf = Buffer.from(expected, 'hex');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  const userId = Number(userIdStr);
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function setNodeSessionCookie(req: Request, res: Response, userId: number | null): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const cookieAttrs = [
    `${SESSION_COOKIE_NAME}=${userId ? encodeURIComponent(signSessionToken(userId)) : ''}`,
    'Path=/',
    'HttpOnly',
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
    userId ? 'Max-Age=86400' : 'Max-Age=0',
  ];
  res.setHeader('Set-Cookie', cookieAttrs.join('; '));
}

function tryBootstrapPhpAndMysql(): boolean {
  try {
    execFileSync('which', ['php'], { stdio: 'ignore' });
  } catch {
    return false;
  }

  // Ensure MariaDB service is running if available
  try {
    const healthOut = execFileSync('php', [path.join(PHP_API_DIR, 'health.php')], {
      env: process.env,
      encoding: 'utf8',
    });
    const parsed = JSON.parse(healthOut) as { success?: boolean };
    if (!parsed.success) {
      if (fs.existsSync('/etc/init.d/mariadb')) {
        execFileSync('service', ['mariadb', 'start'], { stdio: 'ignore' });
      }
      const retryOut = execFileSync('php', [path.join(PHP_API_DIR, 'health.php')], {
        env: process.env,
        encoding: 'utf8',
      });
      const retryParsed = JSON.parse(retryOut) as { success?: boolean };
      if (!retryParsed.success) return false;
    }
  } catch {
    return false;
  }

  phpProcess = spawn('php', ['-S', `127.0.0.1:${PHP_PORT}`, '-t', PHP_API_DIR], {
    env: process.env,
    stdio: 'pipe',
  });

  phpProcess.on('error', () => {
    phpMysqlActive = false;
  });

  phpProcess.on('exit', () => {
    phpMysqlActive = false;
  });

  return true;
}

function proxyToPhp(req: Request, res: Response, scriptName: string): void {
  const queryIndex = req.originalUrl.indexOf('?');
  const queryString = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';

  const proxyHeaders: http.OutgoingHttpHeaders = { ...req.headers };
  delete proxyHeaders.host;

  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: PHP_PORT,
      path: `/${scriptName}${queryString}`,
      method: req.method,
      headers: proxyHeaders,
    },
    (proxyRes) => {
      const headersOut = { ...proxyRes.headers };
      res.writeHead(proxyRes.statusCode || 200, headersOut);
      proxyRes.pipe(res);
    }
  );

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.status(502).json({ success: false, message: 'PHP backend gateway unavailable.' });
    }
  });

  req.pipe(proxyReq);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  phpMysqlActive = tryBootstrapPhpAndMysql();

  // Serve PHP+MySQL API endpoints directly via PHP built-in server when available
  app.all('/api/:script', (req: Request, res: Response, next) => {
    const scriptParam = String(req.params.script || '');
    const allowedScripts = new Set([
      'health.php',
      'products.php',
      'register.php',
      'login.php',
      'logout.php',
      'session.php',
      'checkout.php',
      'orders.php',
    ]);

    if (!allowedScripts.has(scriptParam)) {
      res.status(404).json({ success: false, message: 'Endpoint not found.' });
      return;
    }

    if (phpMysqlActive) {
      proxyToPhp(req, res, scriptParam);
      return;
    }

    next();
  });

  // Fallback Node handlers (used only if php/mysqld are not installed in external deployment)
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health.php', (_req, res) => {
    const store = readFallbackStore();
    res.json({
      success: true,
      engine: 'Node.js N-Tier Store Fallback',
      database: 'mama_mboga_db',
      total_products: store.products.length,
    });
  });

  app.get('/api/products.php', (req, res) => {
    const store = readFallbackStore();
    const idParam = Number(req.query.id || 0);
    const slugParam = String(req.query.slug || '').trim();

    if (idParam > 0 || slugParam) {
      const found = store.products.find((p) => (idParam > 0 ? p.id === idParam : p.slug === slugParam));
      if (!found) {
        res.status(404).json({ success: false, message: 'Produce item not found.' });
        return;
      }
      res.json({ success: true, product: found });
      return;
    }

    const category = String(req.query.category || '').trim();
    const search = String(req.query.search || '').trim().toLowerCase();
    const featured = req.query.featured === '1';

    let products = store.products;
    if (category && category.toLowerCase() !== 'all') {
      products = products.filter((p) => p.category === category);
    }
    if (featured) {
      products = products.filter((p) => p.is_featured);
    }
    if (search) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.origin.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    const categories = Array.from(new Set(store.products.map((p) => p.category))).sort();
    res.json({ success: true, products, categories });
  });

  app.get('/api/session.php', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const userId = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    const store = readFallbackStore();
    const user = userId ? store.users.find((u) => u.id === userId) : undefined;
    res.json({
      success: true,
      authenticated: Boolean(user),
      user: user
        ? {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            phone: user.phone,
            estate: user.estate,
          }
        : null,
    });
  });

  app.post('/api/register.php', (req, res) => {
    const fullName = String(req.body?.full_name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const estate = String(req.body?.estate || '').trim();
    const password = String(req.body?.password || '');

    const errors: Record<string, string> = {};
    if (fullName.length < 2) errors.full_name = 'Please enter your full name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please provide a valid email address.';
    if (!/^[0-9+\-\s]{9,20}$/.test(phone)) errors.phone = 'Please provide a valid Kenyan phone number.';
    if (password.length < 6) errors.password = 'Password must be at least 6 characters long.';

    if (Object.keys(errors).length > 0) {
      res.status(422).json({ success: false, message: 'Please review the highlighted registration fields.', errors });
      return;
    }

    const store = readFallbackStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
        errors: { email: 'This email is already registered. Please sign in instead.' },
      });
      return;
    }

    const newUser: UserRecord = {
      id: store.users.length > 0 ? Math.max(...store.users.map((u) => u.id)) + 1 : 1,
      full_name: fullName,
      email,
      phone,
      estate,
      password_hash: hashPasswordNode(password),
      created_at: new Date().toISOString(),
    };
    store.users.push(newUser);
    writeFallbackStore(store);

    setNodeSessionCookie(req, res, newUser.id);
    res.status(201).json({
      success: true,
      message: 'Account created successfully. Welcome to Mama Mboga Fresh!',
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        phone: newUser.phone,
        estate: newUser.estate,
      },
    });
  });

  app.post('/api/login.php', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const store = readFallbackStore();
    const user = store.users.find((u) => u.email === email);

    if (!user || !verifyPasswordNode(password, user.password_hash)) {
      res.status(401).json({ success: false, message: 'Invalid email or password. Please check your credentials.' });
      return;
    }

    setNodeSessionCookie(req, res, user.id);
    res.json({
      success: true,
      message: 'Signed in successfully.',
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        estate: user.estate,
      },
    });
  });

  app.post('/api/logout.php', (req, res) => {
    setNodeSessionCookie(req, res, null);
    res.json({ success: true, message: 'You have been signed out.' });
  });

  app.post('/api/checkout.php', (req, res) => {
    const customerName = String(req.body?.customer_name || '').trim();
    const customerPhone = String(req.body?.customer_phone || '').trim();
    const deliveryAddress = String(req.body?.delivery_address || '').trim();
    const deliveryNotes = String(req.body?.delivery_notes || '').trim();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];

    const errors: Record<string, string> = {};
    if (customerName.length < 2) errors.customer_name = 'Recipient full name is required.';
    if (!/^[0-9+\-\s]{9,20}$/.test(customerPhone)) errors.customer_phone = 'Valid delivery phone number is required.';
    if (deliveryAddress.length < 5) errors.delivery_address = 'Please enter your estate, street, or house number.';
    if (items.length === 0) errors.items = 'Your produce basket is empty.';

    if (Object.keys(errors).length > 0) {
      res.status(422).json({ success: false, message: 'Please complete all required delivery details.', errors });
      return;
    }

    const store = readFallbackStore();
    const verifiedItems: OrderRecord['items'] = [];
    let subtotal = 0;

    for (const rawItem of items) {
      const productId = Number(rawItem?.product_id || 0);
      const quantity = Number(rawItem?.quantity || 0);
      const product = store.products.find((p) => p.id === productId);
      if (!product || !Number.isInteger(quantity) || quantity <= 0) continue;
      if (quantity > product.stock_qty) {
        res.status(409).json({
          success: false,
          message: `Only ${product.stock_qty} unit(s) of ${product.name} are currently left in stock.`,
        });
        return;
      }
      const lineTotal = Number((product.price_kes * quantity).toFixed(2));
      subtotal += lineTotal;
      product.stock_qty -= quantity;
      verifiedItems.push({
        product_id: product.id,
        product_name: product.name,
        unit_price_kes: product.price_kes,
        quantity,
        line_total_kes: lineTotal,
      });
    }

    if (verifiedItems.length === 0) {
      res.status(422).json({ success: false, message: 'No valid basket items were submitted.' });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const sessionUserId = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    const deliveryFee = subtotal >= 1500 ? 0 : 150;
    const total = subtotal + deliveryFee;
    const orderNumber = 'MM-' + crypto.randomBytes(3).toString('hex').toUpperCase();

    const newOrder: OrderRecord = {
      id: store.orders.length > 0 ? Math.max(...store.orders.map((o) => o.id)) + 1 : 1,
      order_number: orderNumber,
      user_id: sessionUserId,
      customer_name: customerName,
      customer_phone: customerPhone,
      delivery_address: deliveryAddress,
      delivery_notes: deliveryNotes,
      payment_method: 'Pay on Delivery (Cash / Mobile at Door)',
      subtotal_kes: subtotal,
      delivery_fee_kes: deliveryFee,
      total_kes: total,
      status: 'Confirmed — Preparing Fresh Basket',
      items: verifiedItems,
      created_at: new Date().toISOString(),
    };

    store.orders.push(newOrder);
    writeFallbackStore(store);

    res.status(201).json({
      success: true,
      message: 'Order confirmed! Pay on delivery when our rider arrives.',
      order: newOrder,
    });
  });

  app.get('/api/orders.php', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const userId = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    if (!userId) {
      res.status(401).json({ success: false, message: 'Please sign in to view your order history.' });
      return;
    }
    const store = readFallbackStore();
    const orders = store.orders.filter((o) => o.user_id === userId).reverse();
    res.json({ success: true, orders });
  });

  // Expose standalone pure HTML/CSS/JS prototype files at /legacy for inspection
  if (fs.existsSync(LEGACY_HTML_DIR)) {
    app.use('/legacy', express.static(LEGACY_HTML_DIR));
  }

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mama Mboga Fresh server listening on http://0.0.0.0:${PORT} (PHP+MySQL active: ${phpMysqlActive})`);
  });
}

process.on('SIGINT', () => {
  phpProcess?.kill();
  process.exit(0);
});
process.on('SIGTERM', () => {
  phpProcess?.kill();
  process.exit(0);
});

void startServer();
