import { useEffect, useState } from 'react';
import { fetchProducts, fetchSession } from './api/client';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AccountPage } from './pages/AccountPage';
import { CartPage } from './pages/CartPage';
import { CataloguePage } from './pages/CataloguePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import type { AppRoute, CartItem, Product, User } from './types';

const CART_STORAGE_KEY = 'mama_mboga_basket_v1';

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [homeLoading, setHomeLoading] = useState(true);
  const [homeError, setHomeError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const loadFeaturedProducts = () => {
    setHomeLoading(true);
    fetchProducts({ featured: true })
      .then((res) => {
        setFeaturedProducts(res.products);
        setHomeLoading(false);
      })
      .catch((err: Error) => {
        setHomeError(err.message || 'Could not load featured produce.');
        setHomeLoading(false);
      });
  };

  useEffect(() => {
    loadFeaturedProducts();
    fetchSession()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                product,
                quantity: Math.min(product.stock_qty, item.quantity + quantity),
              }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock_qty, quantity) }];
    });
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderConfirmed = () => {
    setCartItems([]);
    loadFeaturedProducts();
  };

  const totalBasketCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#16211A]">
      <Navbar
        currentRoute={route}
        cartCount={totalBasketCount}
        user={user}
        onNavigate={navigate}
        onOpenCartDrawer={() => setCartDrawerOpen(true)}
      />

      <main className="flex-1">
        {route.name === 'home' && (
          <HomePage
            featuredProducts={featuredProducts}
            loading={homeLoading}
            error={homeError}
            onNavigate={navigate}
            onAddToCart={(product) => handleAddToCart(product, 1)}
          />
        )}

        {route.name === 'catalogue' && (
          <CataloguePage
            initialCategory={route.category}
            onNavigate={navigate}
            onAddToCart={(product) => handleAddToCart(product, 1)}
          />
        )}

        {route.name === 'product' && (
          <ProductDetailPage
            productId={route.id}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
          />
        )}

        {route.name === 'cart' && (
          <CartPage
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onNavigate={navigate}
          />
        )}

        {route.name === 'checkout' && (
          <CheckoutPage
            items={cartItems}
            user={user}
            onOrderConfirmed={handleOrderConfirmed}
            onNavigate={navigate}
          />
        )}

        {route.name === 'account' && (
          <AccountPage user={user} onUserChange={setUser} onNavigate={navigate} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={cartDrawerOpen}
        items={cartItems}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onNavigate={navigate}
      />
    </div>
  );
}
