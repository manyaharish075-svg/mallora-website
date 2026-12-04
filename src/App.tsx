import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Camera,
  MapPin,
  Heart,
  ShoppingBag,
  User,
  Sparkles,
  ChevronDown,
  Scale,
  X,
  Menu,
  Compass,
  Store as StoreIcon,
  Tag,
  Gift,
  Route,
  Utensils,
  ListChecks,
  Home,
  LayoutGrid,
  Bell,
  Package,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import {
  DEMO_MALLS,
  MALL_STORES,
  ALL_PRODUCT_CATEGORIES,
  FloorNumber,
  ProductCategory,
  formatINR,
} from './data/mallData';
import { MALL_PRODUCTS, Product } from './data/productsData';
import { HomeView, AppSection } from './components/HomeView';
import { ProductFinderView } from './components/ProductFinderView';
import { MallMapView } from './components/MallMapView';
import { StoreDirectoryView } from './components/StoreDirectoryView';
import { AiAssistantView } from './components/AiAssistantView';
import { OffersView } from './components/OffersView';
import { ItineraryView } from './components/ItineraryView';
import { DiningView } from './components/DiningView';
import {
  GiftFinderView,
  WishlistAndListsView,
  CompareModal,
  CustomerAccountModal,
  ShoppingList,
} from './components/ShoppingToolsViews';
import {
  ProductDetailModal,
  BagItem,
} from './components/ModalsAndDrawer';
import { SmartMultiStoreCart, SavedForLaterItem } from './components/SmartMultiStoreCart';
import { CheckoutView } from './components/CheckoutView';
import { MyOrdersView } from './components/MyOrdersView';
import { StoreAdminDashboard } from './components/StoreAdminDashboard';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { AuthModal } from './components/AuthModal';
import { AdminDashboardView } from './components/AdminDashboardView';
import { Order, CustomerNotification } from './types/orderTypes';

const DEFAULT_LISTS: ShoppingList[] = [
  {
    id: 'list-weekend',
    name: 'Weekend Mall Run',
    productIds: ['gl-01', 'sn-05'],
    checkedIds: [],
  },
  {
    id: 'list-gifts',
    name: 'Birthday & Gifts Ideas',
    productIds: ['pf-02'],
    checkedIds: [],
  },
];


function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [section, setSection] = useState<AppSection>('home');
  const [selectedMallId, setSelectedMallId] = useState<string>(DEMO_MALLS[0].id);

  // Global Interactive Navigation & Filter States
  const [finderCategory, setFinderCategory] = useState<string | null>(null);
  const [finderSearch, setFinderSearch] = useState<string | null>(null);
  const [finderStoreFilter, setFinderStoreFilter] = useState<string | null>(null);
  const [openVisualSearch, setOpenVisualSearch] = useState(false);

  const [mapFocusStoreId, setMapFocusStoreId] = useState<string | null>(null);
  const [mapFocusFloor, setMapFocusFloor] = useState<FloorNumber | null>(null);
  const [mapFocusProductId, setMapFocusProductId] = useState<string | null>(null);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [pendingDiningVenueId, setPendingDiningVenueId] = useState<string | null>(null);
  const [pendingMovieId, setPendingMovieId] = useState<string | null>(null);

  // Header Search Bar & Live Autocomplete
  const [globalSearchInput, setGlobalSearchInput] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Shopping States
  const [bag, setBag] = useState<BagItem[]>(() => readStorage('mallora_bag', []));
  const [savedForLater, setSavedForLater] = useState<SavedForLaterItem[]>(() =>
    readStorage('mallora_saved_later', [])
  );
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage('mallora_wishlist', ['el-01', 'wt-04'])
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>(() =>
    readStorage('mallora_lists', DEFAULT_LISTS)
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage('mallora_recent', [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage('mallora_orders', [])
  );
  const [notifications, setNotifications] = useState<CustomerNotification[]>(() =>
    readStorage('mallora_notifications', [])
  );

  // Auth States
  const [currentUser, setCurrentUser] = useState<any>(() => readStorage('mallora_user', null));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'forgot'>('login');

  useEffect(() => {
    const token = localStorage.getItem('mallora_auth_token');
    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.user) {
            setCurrentUser(data.user);
            localStorage.setItem('mallora_user', JSON.stringify(data.user));
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem('mallora_auth_token');
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    localStorage.removeItem('mallora_auth_token');
    localStorage.removeItem('mallora_user');
    setCurrentUser(null);
    showToast('Logged out successfully');
    navigateTo('home');
  };

  // Modals & Drawers
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const resp = await fetch('/api/orders');
      const data = await resp.json();
      if (Array.isArray(data?.orders)) {
        setOrders(data.orders);
      }
    } catch {
      // keep cached
    }
  };

  const fetchNotifications = async () => {
    try {
      const resp = await fetch('/api/notifications');
      const data = await resp.json();
      if (Array.isArray(data?.notifications)) {
        setNotifications(data.notifications);
      }
    } catch {
      // keep cached
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchNotifications();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mallora_bag', JSON.stringify(bag));
      localStorage.setItem('mallora_saved_later', JSON.stringify(savedForLater));
      localStorage.setItem('mallora_wishlist', JSON.stringify(wishlistIds));
      localStorage.setItem('mallora_lists', JSON.stringify(shoppingLists));
      localStorage.setItem('mallora_recent', JSON.stringify(recentlyViewedIds));
      localStorage.setItem('mallora_orders', JSON.stringify(orders));
      localStorage.setItem('mallora_notifications', JSON.stringify(notifications));
    } catch {
      // ignore storage quota errors
    }
  }, [bag, savedForLater, wishlistIds, shoppingLists, recentlyViewedIds, orders, notifications]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 2200);
  };

  const selectedMall = DEMO_MALLS.find((m) => m.id === selectedMallId) ?? DEMO_MALLS[0];
  const totalCartCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  // Autocomplete Suggestions
  const autocomplete = useMemo(() => {
    const q = globalSearchInput.trim().toLowerCase();
    if (!q) return { products: [], stores: [], categories: [] };
    const products = MALL_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).slice(0, 5);
    const stores = MALL_STORES.filter(
      (s) => s.name.toLowerCase().includes(q) || s.sector.toLowerCase().includes(q)
    ).slice(0, 3);
    const categories = ALL_PRODUCT_CATEGORIES.filter((c) => c.toLowerCase().includes(q)).slice(0, 3);
    return { products, stores, categories };
  }, [globalSearchInput]);

  // Handlers
  const navigateTo = (target: AppSection) => {
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setActiveProduct(product);
    setRecentlyViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8));
  };

  const handleAddToCart = (product: Product, variant?: string) => {
    const chosenVariant = variant || product.variants[0] || 'Standard';
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === chosenVariant
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, variant: chosenVariant, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setBag((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  };

  const handleSaveForLater = (item: BagItem) => {
    setBag((prev) =>
      prev.filter((i) => !(i.product.id === item.product.id && i.variant === item.variant))
    );
    setSavedForLater((prev) => [
      { product: item.product, variant: item.variant, savedAt: new Date().toISOString() },
      ...prev.filter((i) => !(i.product.id === item.product.id && i.variant === item.variant)),
    ]);
    showToast(`Saved ${item.product.name} for later`);
  };

  const handleMoveToCartFromSaved = (savedItem: SavedForLaterItem) => {
    setSavedForLater((prev) =>
      prev.filter(
        (i) => !(i.product.id === savedItem.product.id && i.variant === savedItem.variant)
      )
    );
    handleAddToCart(savedItem.product, savedItem.variant);
  };

  const handleRemoveSavedItem = (productId: string, variant: string) => {
    setSavedForLater((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.variant === variant))
    );
    showToast('Removed item from Saved for Later');
  };

  const handleMoveToWishlistFromCart = (item: BagItem) => {
    handleRemoveItem(item.product.id, item.variant);
    if (!wishlistIds.includes(item.product.id)) {
      setWishlistIds((prev) => [item.product.id, ...prev]);
    }
    showToast(`Moved ${item.product.name} to wishlist`);
  };

  const handleApplyPromoCode = (code: string | null) => {
    setAppliedPromoCode(code);
  };

  const handleOrderPlaced = (order: Order) => {
    setBag([]);
    setAppliedPromoCode(null);
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    fetchNotifications();
    showToast(`Order #${order.id} placed! Store pickup codes generated.`);
    navigateTo('orders');
  };

  const handleMarkNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PUT' });
    } catch {
      // ignore
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await fetch('/api/notifications/read-all', { method: 'PUT' });
    } catch {
      // ignore
    }
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        showToast('Compare supports up to 3 products at once');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleCreateList = (name: string) => {
    setShoppingLists((prev) => [
      { id: `list-${Date.now()}`, name, productIds: [], checkedIds: [] },
      ...prev,
    ]);
    showToast(`Created list "${name}"`);
  };

  const handleAddToList = (listId: string, productId: string) => {
    setShoppingLists((prev) =>
      prev.map((l) =>
        l.id === listId && !l.productIds.includes(productId)
          ? { ...l, productIds: [...l.productIds, productId] }
          : l
      )
    );
  };

  const handleToggleListItemCheck = (listId: string, productId: string) => {
    setShoppingLists((prev) =>
      prev.map((l) => {
        if (l.id !== listId) return l;
        const checked = l.checkedIds.includes(productId);
        return {
          ...l,
          checkedIds: checked
            ? l.checkedIds.filter((id) => id !== productId)
            : [...l.checkedIds, productId],
        };
      })
    );
  };

  const handleRemoveFromList = (listId: string, productId: string) => {
    setShoppingLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              productIds: l.productIds.filter((id) => id !== productId),
              checkedIds: l.checkedIds.filter((id) => id !== productId),
            }
          : l
      )
    );
  };

  const handleLocateStore = (storeId: string, floor: FloorNumber, productId?: string) => {
    setMapFocusStoreId(storeId);
    setMapFocusFloor(floor);
    setMapFocusProductId(productId || null);
    navigateTo('map');
  };

  const handleFilterStoreInFinder = (storeId: string) => {
    setFinderStoreFilter(storeId);
    setFinderCategory(null);
    setFinderSearch('');
    setOpenVisualSearch(false);
    navigateTo('finder');
  };

  const handleSelectCategory = (category: ProductCategory) => {
    setFinderCategory(category);
    setFinderStoreFilter(null);
    setFinderSearch('');
    setOpenVisualSearch(false);
    navigateTo('finder');
  };

  const handleAskAi = (prompt: string) => {
    setPendingAiPrompt(prompt);
    navigateTo('assistant');
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearchInput.trim();
    if (!q) {
      navigateTo('finder');
      return;
    }
    setFinderSearch(q);
    setFinderCategory(null);
    setFinderStoreFilter(null);
    setOpenVisualSearch(false);
    setSearchFocused(false);
    navigateTo('finder');
  };

  const NAV_ITEMS: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'finder', label: 'All Products', icon: LayoutGrid },
    { id: 'map', label: 'Mall Map', icon: Compass },
    { id: 'stores', label: 'Stores (42)', icon: StoreIcon },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'store-portal', label: 'Store Portal', icon: ShieldCheck },
    { id: 'assistant', label: 'MALLORA AI', icon: Sparkles },
    { id: 'offers', label: 'Deals', icon: Tag },
    { id: 'gifts', label: 'Gift Finder', icon: Gift },
    { id: 'itinerary', label: 'Budget Planner', icon: Route },
    { id: 'dining', label: 'Food & Cinema', icon: Utensils },
    { id: 'lists', label: 'Wishlist & Lists', icon: ListChecks },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#243B70]">
      {/* Top Pastel Utility Strip */}
      <div className="border-b border-[#B9C9FF]/50 bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF]/70 to-[#FFE0EC] text-[11px] text-[#243B70]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#3B5BDB]" />
              <label htmlFor="mall-selector" className="sr-only">
                Select Mall Location
              </label>
              <select
                id="mall-selector"
                value={selectedMallId}
                onChange={(e) => setSelectedMallId(e.target.value)}
                className="cursor-pointer bg-transparent font-bold text-[#243B70] focus:outline-none"
              >
                {DEMO_MALLS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-white text-[#243B70]">
                    {m.name} ({m.city})
                  </option>
                ))}
              </select>
            </div>
            <span className="hidden text-[#243B70]/40 md:inline">·</span>
            <span className="hidden font-medium text-[#243B70]/80 md:inline">Open {selectedMall.hours}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {currentUser?.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className="flex items-center gap-1 rounded-lg bg-white/90 hover:bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#243B70] border border-[#B9C9FF] shadow-2xs transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="h-3 w-3 text-[#4F46E5]" />
                <span>Admin Control Center</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('store-portal')}
              className="flex items-center gap-1 rounded-lg bg-white/85 hover:bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#243B70] border border-[#C6BAFF] shadow-2xs transition-colors whitespace-nowrap"
            >
              <StoreIcon className="h-3 w-3 text-[#6366F1]" />
              <span>Store Owner Portal</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('orders')}
              className="flex items-center gap-1 rounded-lg bg-white/75 hover:bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#243B70] transition-colors whitespace-nowrap"
            >
              <Package className="h-3 w-3 text-[#0284C7]" />
              <span>My Orders ({orders.length})</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2 border-l border-[#243B70]/20 pl-2.5">
                <span className="font-bold text-[#243B70]">
                  {currentUser.name} <span className="text-[10px] font-medium text-[#243B70]/70">({currentUser.role})</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg bg-white hover:bg-[#FFF0F6] px-2.5 py-0.5 text-[10px] font-bold text-[#243B70] border border-[#FFC0D8] transition-colors whitespace-nowrap"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                className="flex items-center gap-1 rounded-lg bg-[#243B70] px-3 py-0.5 text-[11px] font-bold text-white shadow-2xs transition-colors hover:bg-[#1B2D58] whitespace-nowrap"
              >
                <User className="h-3 w-3 text-[#DDF3FF]" />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Bright White Luxury Retail Header */}
      <header className="sticky top-0 z-40 border-b border-[#B9C9FF]/50 bg-white/95 text-[#243B70] shadow-[0_8px_24px_-12px_rgba(36,59,112,0.12)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
          {/* Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DDF3FF] via-[#B9C9FF] to-[#FFE0EC] border border-[#B9C9FF] shadow-sm">
              <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
                <path
                  d="M6 23V9L16 17L26 9V23"
                  stroke="#243B70"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="16" cy="7.5" r="2.2" fill="#4F46E5" />
              </svg>
            </div>
            <div>
              <span className="block font-display text-xl font-extrabold tracking-tight text-[#243B70] leading-none">
                MALLORA
              </span>
              <span className="mt-0.5 hidden text-[10px] font-semibold tracking-wide text-[#4F6BFF] sm:block">
                Your Entire Mall. One Intelligent Destination.
              </span>
            </div>
          </button>

          {/* Intelligent Product & AI Search Bar */}
          <div ref={searchBoxRef} className="relative hidden flex-1 md:block">
            <form
              onSubmit={handleGlobalSearchSubmit}
              className="flex items-center overflow-hidden rounded-2xl border border-[#B9C9FF] bg-[#F5F9FF] transition-all focus-within:border-[#6366F1] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#DDF3FF]"
            >
              <Search className="ml-3.5 h-4 w-4 shrink-0 text-[#4F6BFF]" />
              <input
                type="text"
                value={globalSearchInput}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setGlobalSearchInput(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search 155+ products, 42 stores, or ask MALLORA AI..."
                className="h-11 flex-1 bg-transparent px-3 text-sm text-[#243B70] placeholder:text-[#243B70]/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setOpenVisualSearch(true);
                  navigateTo('finder');
                }}
                className="flex h-11 items-center gap-1.5 border-l border-[#DDF3FF] bg-[#F3F0FF]/80 px-3.5 text-xs font-semibold text-[#243B70] transition-colors hover:bg-[#DCD5FF]/70 whitespace-nowrap"
                title="Visual AI Photo Search"
              >
                <Camera className="h-4 w-4 text-[#6366F1]" />
                <span className="hidden lg:inline">Visual Search</span>
              </button>
              <button
                type="submit"
                className="h-11 bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-5 text-xs font-bold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
              >
                Search
              </button>
            </form>

            {/* Live Autocomplete Dropdown */}
            {searchFocused && globalSearchInput.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-[#B9C9FF] bg-white text-[#243B70] shadow-2xl">
                <div className="border-b border-[#DCD5FF]/60 bg-gradient-to-r from-[#DDF3FF]/60 to-[#DCD5FF]/60 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      handleAskAi(globalSearchInput.trim());
                    }}
                    className="flex w-full items-center justify-between text-left text-xs font-bold text-[#243B70] hover:underline"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
                      Ask MALLORA AI about &ldquo;{globalSearchInput.trim()}&rdquo;
                    </span>
                    <span className="text-[#4F46E5]">Launch AI →</span>
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto p-2">
                  {autocomplete.categories.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#243B70]/50">
                        Categories
                      </p>
                      {autocomplete.categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            handleSelectCategory(cat);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold hover:bg-[#F0F9FF]"
                        >
                          <span>{cat}</span>
                          <span className="text-[11px] font-bold text-[#4F46E5]">Browse Category</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {autocomplete.stores.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#243B70]/50">
                        Mall Stores
                      </p>
                      {autocomplete.stores.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            handleFilterStoreInFinder(st.id);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs hover:bg-[#F3F0FF]"
                        >
                          <span className="font-semibold">{st.name}</span>
                          <span className="font-mono-tabular text-[11px] text-[#243B70]/70">
                            Floor {st.floor} · {st.unit}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {autocomplete.products.length > 0 ? (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#243B70]/50">
                        Matching Products
                      </p>
                      {autocomplete.products.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            handleSelectProduct(prod);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs hover:bg-[#EEFCF5]"
                        >
                          <span className="truncate pr-3 font-medium">
                            {prod.name}{' '}
                            <span className="text-[#243B70]/55">· {prod.storeName}</span>
                          </span>
                          <span className="shrink-0 font-mono-tabular font-bold text-[#243B70]">
                            {formatINR(prod.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    autocomplete.stores.length === 0 &&
                    autocomplete.categories.length === 0 && (
                      <p className="px-3 py-4 text-center text-xs text-[#243B70]/60">
                        No direct name match — press Enter to search full descriptions or click Ask MALLORA AI above.
                      </p>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Header Action Icons (Pastel Accents) */}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#B6E2FC] bg-[#DDF3FF]/70 text-[#243B70] transition-colors hover:bg-[#DDF3FF]"
              aria-label="Order Notifications"
              title="Order Notifications"
            >
              <Bell className="h-4 w-4 text-[#164E8A]" />
              {notifications.filter((n) => !n.read).length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#243B70] px-1 font-mono-tabular text-[10px] font-extrabold text-white">
                  {notifications.filter((n) => !n.read).length}
                </span>
              )}
            </button>

            {/* My Orders Button */}
            <button
              type="button"
              onClick={() => navigateTo('orders')}
              className={`relative flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                section === 'orders'
                  ? 'border-[#5CD39E] bg-[#D7F7E8] text-[#0F5D42]'
                  : 'border-[#A7E9CA] bg-[#EEFCF5] text-[#243B70] hover:bg-[#D7F7E8]'
              }`}
              aria-label="My Orders"
            >
              <Package className="h-4 w-4 text-[#0F5D42]" />
              <span className="hidden xl:inline">My Orders</span>
              {orders.length > 0 && (
                <span className="rounded-md bg-white px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#0F5D42] border border-[#A7E9CA]">
                  {orders.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-[#C6BAFF] bg-[#F3F0FF] px-2.5 text-xs font-semibold text-[#243B70] transition-colors hover:bg-[#DCD5FF] whitespace-nowrap"
              aria-label="Customer Account"
            >
              <User className="h-4 w-4 text-[#3B267D]" />
              <span className="hidden xl:inline">Account</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('lists')}
              className="relative flex h-10 items-center gap-1.5 rounded-xl border border-[#FFC0D8] bg-[#FFF2F7] px-2.5 text-xs font-semibold text-[#243B70] transition-colors hover:bg-[#FFE0EC] whitespace-nowrap"
              aria-label="Wishlist and Shopping Lists"
            >
              <Heart className="h-4 w-4 text-[#E11D48]" />
              <span className="hidden xl:inline">Wishlist</span>
              {wishlistIds.length > 0 && (
                <span className="rounded-md bg-[#E11D48] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="relative flex h-10 items-center gap-1.5 rounded-xl border border-[#F7DA82] bg-[#FFF0C2]/80 px-3 text-xs font-bold text-[#243B70] transition-colors hover:bg-[#FFF0C2] whitespace-nowrap"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="h-4 w-4 text-[#7A4B00]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-md bg-[#243B70] px-1.5 py-0.5 font-mono-tabular text-[10px] font-extrabold text-white">
                {totalCartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('assistant')}
              className="hidden h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] border border-[#B9C9FF] px-3.5 text-xs font-bold text-[#243B70] shadow-xs transition-all hover:shadow-md sm:flex whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
              <span>AI Assistant</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#B9C9FF] bg-[#F5F8FF] text-[#243B70] md:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-[#DDF3FF] bg-[#F8FBFF] px-4 py-2.5 md:hidden">
          <form onSubmit={handleGlobalSearchSubmit} className="flex items-center overflow-hidden rounded-xl border border-[#B9C9FF] bg-white">
            <Search className="ml-3 h-4 w-4 shrink-0 text-[#4F6BFF]" />
            <input
              type="text"
              value={globalSearchInput}
              onChange={(e) => setGlobalSearchInput(e.target.value)}
              placeholder="Search products, stores or brands..."
              className="h-10 flex-1 bg-transparent px-2.5 text-xs text-[#243B70] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setOpenVisualSearch(true);
                navigateTo('finder');
              }}
              className="px-2.5 text-[#6366F1]"
              aria-label="Visual AI Search"
            >
              <Camera className="h-4 w-4" />
            </button>
            <button type="submit" className="h-10 bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-3 text-xs font-bold text-white">
              Go
            </button>
          </form>
        </div>

        {/* Pastel-Accented Sub-Navbar */}
        <nav className="border-t border-[#E6EEFF] bg-gradient-to-r from-white via-[#F7FAFF] to-white text-[#243B70]" aria-label="Primary Mall Navigation">
          <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'finder') {
                      setOpenVisualSearch(false);
                    }
                    navigateTo(item.id);
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF] to-[#FFE0EC] text-[#243B70] border border-[#B9C9FF] shadow-2xs font-bold'
                      : 'text-[#243B70]/80 hover:bg-[#EEF4FF] hover:text-[#243B70]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#4F46E5]' : 'text-[#6366F1]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#DDF3FF] bg-white px-4 py-3 text-[#243B70] md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'finder') {
                        setOpenVisualSearch(false);
                      }
                      navigateTo(item.id);
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                      section === item.id
                        ? 'border-[#B9C9FF] bg-gradient-to-r from-[#DDF3FF] to-[#DCD5FF] text-[#243B70] font-bold'
                        : 'border-[#E6EEFF] bg-[#F8FBFF] text-[#243B70]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 text-[#4F46E5]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 sm:px-6">
        {section === 'home' && (
          <HomeView
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            recentlyViewedIds={recentlyViewedIds}
            onNavigate={navigateTo}
            onSelectCategory={handleSelectCategory}
            onAskAi={handleAskAi}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onLocateStore={handleLocateStore}
            onFilterStoreInFinder={handleFilterStoreInFinder}
            onOpenDiningVenue={(venueId) => {
              setPendingDiningVenueId(venueId || null);
              navigateTo('dining');
            }}
            onOpenMovie={(movieId) => {
              setPendingMovieId(movieId);
              navigateTo('dining');
            }}
          />
        )}

        {section === 'finder' && (
          <ProductFinderView
            initialCategory={finderCategory}
            initialSearch={finderSearch}
            initialStoreFilter={finderStoreFilter}
            openVisualSearchInitially={openVisualSearch}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onClearInitialFilters={() => {
              setFinderCategory(null);
              setFinderSearch(null);
              setFinderStoreFilter(null);
            }}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onLocateStore={handleLocateStore}
          />
        )}

        {section === 'map' && (
          <MallMapView
            focusedStoreId={mapFocusStoreId}
            focusedFloor={mapFocusFloor}
            focusedProductId={mapFocusProductId}
            onClearFocusedProduct={() => setMapFocusProductId(null)}
            onSelectProduct={handleSelectProduct}
            onFilterStoreInFinder={handleFilterStoreInFinder}
          />
        )}

        {section === 'stores' && (
          <StoreDirectoryView
            onLocateStore={handleLocateStore}
            onFilterStoreInFinder={handleFilterStoreInFinder}
          />
        )}

        {section === 'assistant' && (
          <AiAssistantView
            pendingPrompt={pendingAiPrompt}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onConsumePendingPrompt={() => setPendingAiPrompt(null)}
            onSelectProduct={handleSelectProduct}
            onAddToBag={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onLocateStore={handleLocateStore}
          />
        )}

        {section === 'offers' && (
          <OffersView
            onLocateStore={handleLocateStore}
            onFilterStoreInFinder={handleFilterStoreInFinder}
          />
        )}

        {section === 'itinerary' && (
          <ItineraryView
            onSelectProduct={handleSelectProduct}
            onLocateStore={handleLocateStore}
            onAddToCart={(p) => handleAddToCart(p)}
          />
        )}

        {section === 'dining' && (
          <DiningView
            onLocateStore={handleLocateStore}
            initialVenueId={pendingDiningVenueId}
            onConsumeInitialVenue={() => setPendingDiningVenueId(null)}
            initialMovieId={pendingMovieId}
            onConsumeInitialMovie={() => setPendingMovieId(null)}
          />
        )}

        {section === 'gifts' && (
          <GiftFinderView
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onLocateStore={handleLocateStore}
            onAskAi={handleAskAi}
          />
        )}

        {section === 'lists' && (
          <WishlistAndListsView
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            shoppingLists={shoppingLists}
            onCreateList={handleCreateList}
            onToggleListItemCheck={handleToggleListItemCheck}
            onRemoveFromList={handleRemoveFromList}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => handleAddToCart(p)}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onLocateStore={handleLocateStore}
          />
        )}

        {section === 'orders' && (
          <MyOrdersView
            orders={orders}
            onRefreshOrders={fetchOrders}
            onLocateStore={handleLocateStore}
            onContinueShopping={() => navigateTo('finder')}
          />
        )}

        {section === 'checkout' && (
          <CheckoutView
            items={bag}
            appliedPromoCode={appliedPromoCode}
            onOrderPlaced={handleOrderPlaced}
            onBackToCart={() => {
              setBagOpen(true);
              navigateTo('home');
            }}
            onLocateStore={handleLocateStore}
          />
        )}

        {section === 'store-portal' && (
          <StoreAdminDashboard
            onLocateStore={handleLocateStore}
            onClose={() => navigateTo('home')}
          />
        )}

        {section === 'admin' && (
          <AdminDashboardView onLocateStore={handleLocateStore} />
        )}
      </main>

      {/* Floating Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-[#B9C9FF] bg-white/95 px-4 py-2.5 text-[#243B70] shadow-[0_14px_34px_-10px_rgba(36,59,112,0.28)] backdrop-blur-md">
          <Scale className="h-4 w-4 text-[#4F46E5]" />
          <span className="text-xs font-bold whitespace-nowrap">
            {compareIds.length}/3 Products Selected to Compare
          </span>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-3 py-1.5 text-xs font-bold text-white whitespace-nowrap"
          >
            Compare Now
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="text-xs font-semibold text-[#243B70]/70 hover:text-[#243B70]"
          >
            Clear
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 rounded-2xl border border-[#A7E9CA] bg-[#EEFCF5] px-4 py-2.5 text-xs font-bold text-[#0F5D42] shadow-[0_12px_28px_-8px_rgba(16,185,129,0.35)]">
          {toastMsg}
        </div>
      )}

      {/* Bright Luxury Pastel Footer */}
      <footer className="mt-14 border-t border-[#B9C9FF]/50 bg-gradient-to-br from-[#F0F9FF] via-[#F5F2FF] to-[#FFF2F7] text-[#243B70]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display text-xl font-extrabold text-[#243B70]">MALLORA</span>
              <span className="rounded-full bg-white/90 px-3 py-0.5 text-xs font-semibold text-[#4F46E5] border border-[#C6BAFF]">
                Your Entire Mall. One Intelligent Destination.
              </span>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#243B70]/80">
              {selectedMall.name} · {selectedMall.address}. Open daily {selectedMall.hours}. Store listings, products, ₹ prices, offers, and inventory shown in MALLORA are simulated demo previews, not official brand partnerships or live stock.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#243B70]">
              Explore Mall
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium text-[#243B70]/85">
              <li>
                <button type="button" onClick={() => navigateTo('finder')} className="hover:text-[#4F46E5]">
                  155+ Products Catalogue
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('stores')} className="hover:text-[#4F46E5]">
                  42-Store Directory
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('map')} className="hover:text-[#4F46E5]">
                  3-Floor Interactive Map
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('dining')} className="hover:text-[#4F46E5]">
                  Food Court, Cafes &amp; IMAX
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#243B70]">
              Smart Tools
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium text-[#243B70]/85">
              <li>
                <button type="button" onClick={() => navigateTo('assistant')} className="hover:text-[#4F46E5]">
                  MALLORA AI Shopping Assistant
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('itinerary')} className="hover:text-[#4F46E5]">
                  AI Budget &amp; Route Planner
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('gifts')} className="hover:text-[#4F46E5]">
                  Curated Gift Finder
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('offers')} className="hover:text-[#4F46E5]">
                  Exclusive Mall Deals
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#B9C9FF]/40 bg-white/50 py-4 text-center text-[11px] font-medium text-[#243B70]/70">
          MALLORA Smart Shopping Mall Platform · Demo Retail Experience
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={activeProduct}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        isCompared={activeProduct ? compareIds.includes(activeProduct.id) : false}
        shoppingLists={shoppingLists}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onAddToList={handleAddToList}
        onLocateStore={handleLocateStore}
      />

      <SmartMultiStoreCart
        open={bagOpen}
        items={bag}
        savedForLater={savedForLater}
        wishlistIds={wishlistIds}
        appliedPromoCode={appliedPromoCode}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onSaveForLater={handleSaveForLater}
        onMoveToCartFromSaved={handleMoveToCartFromSaved}
        onRemoveSavedItem={handleRemoveSavedItem}
        onMoveToWishlist={handleMoveToWishlistFromCart}
        onApplyPromoCode={handleApplyPromoCode}
        onProceedToCheckout={() => navigateTo('checkout')}
        onLocateStore={handleLocateStore}
        onContinueShopping={() => {
          setBagOpen(false);
          navigateTo('finder');
        }}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onSelectOrder={() => {
          navigateTo('orders');
        }}
      />

      <CompareModal
        open={compareOpen}
        compareIds={compareIds}
        onClose={() => setCompareOpen(false)}
        onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onAddToCart={(p) => handleAddToCart(p)}
        onLocateStore={handleLocateStore}
      />

      <CustomerAccountModal
        open={accountOpen}
        selectedMallId={selectedMallId}
        wishlistCount={wishlistIds.length}
        cartCount={totalCartCount}
        orders={(orders || []).map((o) => ({
          id: o.id,
          date: o.createdAt
            ? new Date(o.createdAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : 'Recent',
          total: o.totalAmount || 0,
          itemsCount: (o.storeOrders || []).reduce(
            (sum, so) => sum + (so.items || []).reduce((iSum, itm) => iSum + (itm.quantity || 1), 0),
            0
          ),
        }))}
        onClose={() => setAccountOpen(false)}
        onOpenOrders={() => navigateTo('orders')}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={(usr, token) => {
          setCurrentUser(usr);
          showToast(`Welcome back, ${usr.name}! (${usr.role})`);
          if (usr.role === 'ADMIN') navigateTo('admin');
          else if (usr.role === 'STORE_OWNER') navigateTo('store-portal');
        }}
      />
    </div>
  );
}
