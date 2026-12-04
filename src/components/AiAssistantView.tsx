import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  MapPin,
  ShoppingBag,
  Info,
  Utensils,
  Store as StoreIcon,
  Heart,
  Scale,
  Wallet,
  Route,
  RotateCcw,
  Check,
} from 'lucide-react';
import {
  MALL_STORES,
  DINING_VENUES,
  FloorNumber,
  formatINR,
} from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';
import { runSmartCatalogueAssistantMatch } from '../utils/budgetPlannerEngine';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  productIds?: string[];
  storeIds?: string[];
  diningIds?: string[];
  routeSummary?: string;
  followUpSuggestions?: string[];
  fallbackNotice?: string;
  canRetryAi?: boolean;
  originalQuery?: string;
  sourceLabel?: 'Gemini AI' | 'Smart Catalogue';
}

interface AiAssistantViewProps {
  pendingPrompt: string | null;
  wishlistIds: string[];
  compareIds: string[];
  onConsumePendingPrompt: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare: (productId: string) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
}

const STARTER_PROMPTS = [
  'Find birthday gifts under ₹1,500.',
  'I have ₹4,000. I want sneakers, perfume and a gift.',
  'Compare wireless headphones under ₹18,000.',
  'Plan shopping for ₹10,000 with clothes and footwear.',
];

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  pendingPrompt,
  wishlistIds,
  compareIds,
  onConsumePendingPrompt,
  onSelectProduct,
  onAddToBag,
  onToggleWishlist,
  onToggleCompare,
  onLocateStore,
}) => {
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to MALLORA AI Concierge. Ask for gifts, product comparisons, or multi-item mall bundles—every suggestion uses real prices, stores, and floor locations across our 42-store catalogue.',
      followUpSuggestions: STARTER_PROMPTS.slice(0, 3),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const bottomRef = useRef<HTMLDivElement>(null);
  const lastConsumedPromptRef = useRef<string | null>(null);
  const sessionAiCacheRef = useRef<Map<string, Omit<ChatTurn, 'id' | 'role'>>>(new Map());

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleQuickAdd = (product: Product) => {
    onAddToBag(product);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1300);
  };

  const buildFallbackTurnData = (
    query: string,
    notice = 'AI Concierge is temporarily busy. Showing instant verified matches from the MALLORA catalogue.'
  ): Omit<ChatTurn, 'id' | 'role'> => {
    const fallback = runSmartCatalogueAssistantMatch(query);
    return {
      text: fallback.reply,
      productIds: fallback.productIds,
      storeIds: fallback.storeIds,
      diningIds: fallback.diningIds,
      routeSummary: fallback.routeSummary,
      followUpSuggestions: STARTER_PROMPTS.filter(
        (s) => s.toLowerCase() !== query.toLowerCase()
      ).slice(0, 3),
      fallbackNotice: notice,
      canRetryAi: true,
      originalQuery: query,
      sourceLabel: 'Smart Catalogue',
    };
  };

  const upsertAssistantTurn = (
    targetTurnId: string | undefined,
    payload: Omit<ChatTurn, 'id' | 'role'>
  ) => {
    if (targetTurnId) {
      setMessages((prev) =>
        prev.map((m) => (m.id === targetTurnId ? { ...m, ...payload } : m))
      );
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          ...payload,
        },
      ]);
    }
  };

  const sendMessage = async (
    promptText: string,
    options?: { skipUserEcho?: boolean; replaceTurnId?: string }
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    if (!options?.skipUserEcho) {
      const userMsg: ChatTurn = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }

    const cacheKey = trimmed.toLowerCase();
    const cachedReply = sessionAiCacheRef.current.get(cacheKey);
    if (cachedReply) {
      upsertAssistantTurn(options?.replaceTurnId, cachedReply);
      return;
    }

    // During active rate-limit cooldown, immediately provide instant catalogue matching without burning API calls
    if (cooldownSeconds > 0 && !options?.replaceTurnId) {
      upsertAssistantTurn(
        options?.replaceTurnId,
        buildFallbackTurnData(
          trimmed,
          `Instant MALLORA catalogue picks shown while AI Concierge resets (${cooldownSeconds}s).`
        )
      );
      return;
    }

    setLoading(true);

    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages
            .filter((m) => m.id !== 'welcome' && !m.fallbackNotice && m.text)
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const rawText = await resp.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        data = {};
      }

      if (!resp.ok) {
        const retryWait =
          typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0
            ? data.retryAfterSeconds
            : resp.status === 429
              ? 20
              : 0;
        if (retryWait > 0) {
          setCooldownSeconds(retryWait);
        }

        const friendlyNotice =
          resp.status === 429 || retryWait > 0
            ? 'AI Concierge is experiencing high demand. Showing instant verified matches from the MALLORA catalogue.'
            : 'AI Concierge could not connect right now. Showing instant verified matches from the MALLORA catalogue.';

        upsertAssistantTurn(
          options?.replaceTurnId,
          buildFallbackTurnData(trimmed, friendlyNotice)
        );
        return;
      }

      const replyText =
        typeof data.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : '';
      const productIds = Array.isArray(data.productIds)
        ? data.productIds.filter((id): id is string => typeof id === 'string')
        : [];
      const storeIds = Array.isArray(data.storeIds)
        ? data.storeIds.filter((id): id is string => typeof id === 'string')
        : [];
      const diningIds = Array.isArray(data.diningIds)
        ? data.diningIds.filter((id): id is string => typeof id === 'string')
        : [];

      if (
        !replyText &&
        productIds.length === 0 &&
        storeIds.length === 0 &&
        diningIds.length === 0
      ) {
        upsertAssistantTurn(
          options?.replaceTurnId,
          buildFallbackTurnData(
            trimmed,
            'Showing instant verified matches from the MALLORA catalogue.'
          )
        );
        return;
      }

      // If Gemini replied with text but omitted product IDs on a product request, enrich with catalogue matches if helpful
      let finalProductIds = productIds;
      let finalStoreIds = storeIds;
      let finalDiningIds = diningIds;
      let finalRoute = typeof data.routeSummary === 'string' ? data.routeSummary : '';

      if (finalProductIds.length === 0 && finalDiningIds.length === 0) {
        const localAux = runSmartCatalogueAssistantMatch(trimmed);
        finalProductIds = localAux.productIds;
        finalStoreIds = localAux.storeIds;
        finalDiningIds = localAux.diningIds;
        if (!finalRoute) finalRoute = localAux.routeSummary;
      }

      const turnData: Omit<ChatTurn, 'id' | 'role'> = {
        text: replyText || 'Here are the closest matches from the MALLORA catalogue.',
        productIds: finalProductIds,
        storeIds: finalStoreIds,
        diningIds: finalDiningIds,
        routeSummary: finalRoute,
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions.filter((s): s is string => typeof s === 'string')
          : [],
        originalQuery: trimmed,
        canRetryAi: false,
        fallbackNotice: undefined,
        sourceLabel: 'Gemini AI',
      };

      sessionAiCacheRef.current.set(cacheKey, turnData);
      upsertAssistantTurn(options?.replaceTurnId, turnData);
    } catch {
      upsertAssistantTurn(
        options?.replaceTurnId,
        buildFallbackTurnData(
          trimmed,
          'Connection interrupted — showing instant verified matches from the MALLORA catalogue.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt !== lastConsumedPromptRef.current) {
      lastConsumedPromptRef.current = pendingPrompt;
      const prompt = pendingPrompt;
      onConsumePendingPrompt();
      sendMessage(prompt);
    }
    if (!pendingPrompt) {
      lastConsumedPromptRef.current = null;
    }
  }, [pendingPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16 pt-2">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1228] p-6 text-white sm:flex-row sm:items-end sm:p-7">
        <div>
          <p className="text-xs font-semibold text-cyan-300">
            Conversational Mall Concierge · Demo Catalogue
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            MALLORA AI Shopping Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Ask naturally for birthday gifts, comparisons, or multi-item bundles across 42 stores and 155+ products.
          </p>
        </div>
        <span className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-cyan-200">
          42 Stores · 3 Floors
        </span>
      </div>

      {/* Starter Prompt Bar */}
      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(prompt)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-medium text-[#0B1228] shadow-xs transition-colors hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Conversation Window */}
      <div className="flex min-h-[500px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="max-h-[66vh] space-y-6 overflow-y-auto bg-[#F8FAFC] p-4 sm:p-7">
          {messages.map((turn) => {
            const matchedProducts = (turn.productIds ?? [])
              .map((id) => MALL_PRODUCTS.find((p) => p.id === id))
              .filter((p): p is Product => Boolean(p));

            const matchedStores = (turn.storeIds ?? [])
              .map((id) => MALL_STORES.find((s) => s.id === id))
              .filter((s): s is NonNullable<typeof s> => Boolean(s));

            const matchedDining = (turn.diningIds ?? [])
              .map((id) => DINING_VENUES.find((d) => d.id === id))
              .filter((d): d is NonNullable<typeof d> => Boolean(d));

            const calculatedTotal = matchedProducts.reduce((sum, p) => sum + p.price, 0);

            return (
              <div
                key={turn.id}
                className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {turn.role === 'user' ? (
                  <div className="max-w-xl rounded-2xl rounded-br-sm bg-[#0B1228] px-5 py-3 text-sm font-medium text-white shadow-xs">
                    {turn.text}
                  </div>
                ) : (
                  <div className="w-full max-w-4xl space-y-4">
                    {turn.fallbackNotice && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-200 bg-cyan-50/80 px-4 py-3 text-xs text-[#0B1228]">
                        <div className="flex items-center gap-2.5">
                          <Info className="h-4 w-4 shrink-0 text-cyan-700" />
                          <span>{turn.fallbackNotice}</span>
                        </div>
                        {turn.canRetryAi && turn.originalQuery && (
                          <button
                            type="button"
                            disabled={loading || cooldownSeconds > 0}
                            onClick={() =>
                              sendMessage(turn.originalQuery!, {
                                skipUserEcho: true,
                                replaceTurnId: turn.id,
                              })
                            }
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1228] transition-colors hover:bg-cyan-100 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5 text-cyan-700" />
                            {cooldownSeconds > 0 ? `Retry AI (${cooldownSeconds}s)` : 'Retry AI'}
                          </button>
                        )}
                      </div>
                    )}

                    {turn.text && (
                      <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-violet-700">
                            <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                            <span>
                              MALLORA AI Concierge
                              {turn.sourceLabel ? ` · ${turn.sourceLabel}` : ''}
                            </span>
                          </div>
                          {calculatedTotal > 0 && (
                            <span className="flex items-center gap-1.5 rounded-lg bg-cyan-50 px-2.5 py-1 font-mono-tabular text-xs font-bold text-cyan-900 ring-1 ring-cyan-200">
                              <Wallet className="h-3.5 w-3.5 text-cyan-600" />
                              Catalogue Total: {formatINR(calculatedTotal)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm leading-relaxed text-[#0B1228]">{turn.text}</p>

                        {turn.routeSummary && (
                          <div className="mt-3 flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/70 px-3.5 py-2.5 text-xs font-medium text-[#0B1228]">
                            <Route className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-700" />
                            <span>
                              <strong>Suggested Mall Route:</strong> {turn.routeSummary}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Recommended Product Cards */}
                    {matchedProducts.length > 0 && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {matchedProducts.map((product) => {
                          const isWished = wishlistIds.includes(product.id);
                          const isComp = compareIds.includes(product.id);
                          const isAdded = Boolean(addedIds[product.id]);
                          const discountPct = product.originalPrice
                            ? Math.round(
                                ((product.originalPrice - product.price) / product.originalPrice) *
                                  100
                              )
                            : 0;

                          return (
                            <div
                              key={product.id}
                              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
                            >
                              <div className="relative border-b border-slate-100 bg-white">
                                <button
                                  type="button"
                                  onClick={() => onSelectProduct(product)}
                                  className="block w-full text-left"
                                >
                                  <ProductVisual
                                    image={product.image}
                                    artworkType={product.artworkType}
                                    colorHex={product.colorHex}
                                    secondaryHex={product.secondaryHex}
                                    alt={product.name}
                                    className="aspect-[4/3] w-full"
                                  />
                                </button>
                                {discountPct > 0 && (
                                  <span className="absolute left-2.5 top-2.5 rounded-md bg-emerald-600 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-white">
                                    {discountPct}% OFF
                                  </span>
                                )}
                                <div className="absolute right-2 top-2 flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() => onToggleCompare(product.id)}
                                    className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs ${
                                      isComp
                                        ? 'border-violet-600 bg-violet-600 text-white'
                                        : 'border-slate-200 bg-white/95 text-slate-600 hover:text-violet-700'
                                    }`}
                                    aria-label="Compare product"
                                  >
                                    <Scale className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onToggleWishlist(product.id)}
                                    className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs ${
                                      isWished
                                        ? 'border-rose-500 bg-rose-500 text-white'
                                        : 'border-slate-200 bg-white/95 text-slate-600 hover:text-rose-500'
                                    }`}
                                    aria-label="Wishlist product"
                                  >
                                    <Heart className={`h-3.5 w-3.5 ${isWished ? 'fill-current' : ''}`} />
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-1 flex-col justify-between p-4">
                                <div>
                                  <p className="truncate text-[11px] font-bold uppercase tracking-wide text-violet-700">
                                    {product.brand}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => onSelectProduct(product)}
                                    className="mt-1 line-clamp-2 text-left font-display text-sm font-bold text-[#0B1228] hover:text-violet-700"
                                  >
                                    {product.name}
                                  </button>
                                  <p className="mt-1.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500">
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-600" />
                                    <span className="truncate">
                                      {product.storeName} · Floor {product.floor}
                                    </span>
                                  </p>
                                  {product.specs.length > 0 && (
                                    <p className="mt-1.5 line-clamp-1 text-[11px] text-slate-500">
                                      {product.specs.slice(0, 2).join(' · ')}
                                    </p>
                                  )}
                                </div>

                                <div className="mt-3 border-t border-slate-100 pt-3">
                                  <div className="flex items-baseline gap-2">
                                    <span className="font-mono-tabular text-base font-bold text-[#0B1228]">
                                      {formatINR(product.price)}
                                    </span>
                                    {product.originalPrice && (
                                      <span className="font-mono-tabular text-xs text-slate-400 line-through">
                                        {formatINR(product.originalPrice)}
                                      </span>
                                    )}
                                  </div>

                                  <div className="mt-3 grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdd(product)}
                                      className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-[#0B1228] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] whitespace-nowrap"
                                    >
                                      {isAdded ? (
                                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                                      ) : (
                                        <ShoppingBag className="h-3.5 w-3.5 text-cyan-300" />
                                      )}
                                      {isAdded ? 'Added' : 'Add to Cart'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onLocateStore(product.storeId, product.floor, product.id)
                                      }
                                      className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0B1228] transition-colors hover:border-cyan-500 hover:bg-cyan-50 whitespace-nowrap"
                                    >
                                      <MapPin className="h-3.5 w-3.5 text-cyan-600" />
                                      Find in Mall
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Recommended Stores */}
                    {matchedStores.length > 0 && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {matchedStores.map((store) => (
                          <div
                            key={store.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                                <StoreIcon className="h-3.5 w-3.5" />
                                <span>
                                  Floor {store.floor} · {store.unit} · {store.wing}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate font-display text-sm font-bold text-[#0B1228]">
                                {store.name}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onLocateStore(store.id, store.floor)}
                              className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1228] hover:border-cyan-500"
                            >
                              Find in Mall
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Recommended Dining */}
                    {matchedDining.length > 0 && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {matchedDining.map((venue) => (
                          <div
                            key={venue.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700">
                                <Utensils className="h-3.5 w-3.5" />
                                <span>
                                  Floor {venue.floor} · ~{formatINR(venue.priceForTwo)} for two
                                </span>
                              </div>
                              <p className="mt-0.5 truncate font-display text-sm font-bold text-[#0B1228]">
                                {venue.name}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {venue.cuisineOrExperience}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onLocateStore(venue.storeId, venue.floor)}
                              className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1228] hover:border-cyan-500"
                            >
                              Find in Mall
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Follow-up Suggestions */}
                    {turn.followUpSuggestions && turn.followUpSuggestions.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {turn.followUpSuggestions.map((sugg) => (
                          <button
                            key={sugg}
                            type="button"
                            disabled={loading}
                            onClick={() => sendMessage(sugg)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-violet-400 hover:text-violet-700"
                          >
                            {sugg}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0B1228] shadow-xs">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />
              <span>
                MALLORA AI is searching 155+ products across 42 stores and calculating your route...
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-200 bg-white p-4"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'Find birthday gifts under ₹1,500.' or 'Compare wireless headphones under ₹18,000.'"
              className="h-12 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#0B1228] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 text-sm font-bold text-slate-950 transition-opacity hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
            >
              <Send className="h-4 w-4" />
              Ask MALLORA
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
