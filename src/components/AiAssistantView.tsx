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
import { StoreBrandLogo } from './BrandLogo';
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
      {/* Lavender & Sky Blue AI Hero Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#C6BAFF] bg-gradient-to-r from-[#DDF3FF] via-[#DCD5FF]/85 to-[#FFE0EC]/75 p-6 text-[#243B70] shadow-[0_14px_34px_-16px_rgba(99,102,241,0.3)] sm:flex-row sm:items-end sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B9C9FF] bg-white/90 px-3 py-1 text-xs font-bold text-[#3B267D]">
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
            Conversational Mall Concierge · Demo Catalogue
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl">
            MALLORA AI Shopping Assistant
          </h1>
          <p className="mt-1 text-sm text-[#243B70]/80">
            Ask naturally for birthday gifts, comparisons, or multi-item bundles across 42 stores and 155+ products.
          </p>
        </div>
        <span className="shrink-0 rounded-2xl border border-[#B9C9FF] bg-white/90 px-4 py-2 text-xs font-extrabold text-[#243B70] shadow-2xs">
          42 Stores · 3 Floors
        </span>
      </div>

      {/* Pastel Starter Prompt Bar */}
      <div className="flex flex-wrap gap-2">
        {STARTER_PROMPTS.map((prompt, idx) => {
          const pillTone =
            idx % 2 === 0
              ? 'border-[#A9DCFF] bg-[#DDF3FF]/70 hover:bg-[#DDF3FF]'
              : 'border-[#C6BAFF] bg-[#DCD5FF]/70 hover:bg-[#DCD5FF]';
          return (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(prompt)}
              className={`rounded-2xl border px-3.5 py-2 text-left text-xs font-bold text-[#243B70] shadow-2xs transition-all hover:-translate-y-0.5 disabled:opacity-50 ${pillTone}`}
            >
              {prompt}
            </button>
          );
        })}
      </div>

      {/* Chat Conversation Window */}
      <div className="flex min-h-[500px] flex-col justify-between overflow-hidden rounded-3xl border border-[#C6BAFF] bg-white shadow-[0_18px_40px_-20px_rgba(99,102,241,0.25)]">
        <div className="max-h-[66vh] space-y-6 overflow-y-auto bg-gradient-to-b from-[#F4F8FF] via-[#F9F7FF] to-white p-4 sm:p-7">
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
                  <div className="max-w-xl rounded-2xl rounded-br-sm bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-5 py-3 text-sm font-semibold text-white shadow-sm">
                    {turn.text}
                  </div>
                ) : (
                  <div className="w-full max-w-4xl space-y-4">
                    {turn.fallbackNotice && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A9DCFF] bg-[#DDF3FF]/75 px-4 py-3 text-xs text-[#243B70]">
                        <div className="flex items-center gap-2.5">
                          <Info className="h-4 w-4 shrink-0 text-[#164E8A]" />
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
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#A9DCFF] bg-white px-3 py-1.5 text-xs font-bold text-[#243B70] transition-colors hover:bg-[#F0F9FF] disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5 text-[#164E8A]" />
                            {cooldownSeconds > 0 ? `Retry AI (${cooldownSeconds}s)` : 'Retry AI'}
                          </button>
                        )}
                      </div>
                    )}

                    {turn.text && (
                      <div className="rounded-3xl rounded-tl-sm border border-[#C6BAFF] bg-white p-5 shadow-xs">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-extrabold text-[#3B267D]">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#DCD5FF]">
                              <Sparkles className="h-3.5 w-3.5 text-[#3B267D]" />
                            </span>
                            <span>
                              MALLORA AI Concierge
                              {turn.sourceLabel ? ` · ${turn.sourceLabel}` : ''}
                            </span>
                          </div>
                          {calculatedTotal > 0 && (
                            <span className="flex items-center gap-1.5 rounded-xl bg-[#DDF3FF] px-3 py-1 font-mono-tabular text-xs font-extrabold text-[#164E8A] ring-1 ring-[#A9DCFF]">
                              <Wallet className="h-3.5 w-3.5 text-[#164E8A]" />
                              Catalogue Total: {formatINR(calculatedTotal)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm leading-relaxed text-[#243B70]">{turn.text}</p>

                        {turn.routeSummary && (
                          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#C6BAFF] bg-[#F3F0FF] px-3.5 py-2.5 text-xs font-semibold text-[#243B70]">
                            <Route className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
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
                              className="flex flex-col overflow-hidden rounded-2xl border border-[#C6BAFF]/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                            >
                              <div className="relative border-b border-[#EEF2FF]">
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
                                    bgTintClass="bg-[#F3F0FF]"
                                    alt={product.name}
                                    className="aspect-[4/3] w-full"
                                  />
                                </button>
                                {discountPct > 0 && (
                                  <span className="absolute left-3 top-3 rounded-lg bg-gradient-to-r from-[#FF7597] to-[#6366F1] px-2 py-0.5 font-mono-tabular text-[10px] font-extrabold text-white">
                                    {discountPct}% OFF
                                  </span>
                                )}
                                <div className="absolute right-3 top-3 flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() => onToggleCompare(product.id)}
                                    className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs ${
                                      isComp
                                        ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                                        : 'border-[#B9C9FF] bg-white/95 text-[#243B70] hover:bg-[#DCD5FF]'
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
                                        ? 'border-[#E11D48] bg-[#E11D48] text-white'
                                        : 'border-[#FFC0D8] bg-white/95 text-[#243B70] hover:bg-[#FFE0EC] hover:text-[#E11D48]'
                                    }`}
                                    aria-label="Wishlist product"
                                  >
                                    <Heart className={`h-3.5 w-3.5 ${isWished ? 'fill-current' : ''}`} />
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-1 flex-col justify-between p-4">
                                <div>
                                  <p className="truncate text-[11px] font-bold uppercase tracking-wide text-[#4F46E5]">
                                    {product.brand}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => onSelectProduct(product)}
                                    className="mt-1 line-clamp-2 text-left font-display text-sm font-bold text-[#243B70] hover:text-[#4F46E5]"
                                  >
                                    {product.name}
                                  </button>
                                  <p className="mt-1.5 flex items-center gap-1 truncate text-xs font-medium text-[#243B70]/70">
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]" />
                                    <span className="truncate">
                                      {product.storeName} · Floor {product.floor}
                                    </span>
                                  </p>
                                  {product.specs.length > 0 && (
                                    <p className="mt-1.5 line-clamp-1 text-[11px] text-[#243B70]/65">
                                      {product.specs.slice(0, 2).join(' · ')}
                                    </p>
                                  )}
                                </div>

                                <div className="mt-3 border-t border-[#F0F4FF] pt-3">
                                  <div className="flex items-baseline gap-2">
                                    <span className="font-mono-tabular text-base font-extrabold text-[#243B70]">
                                      {formatINR(product.price)}
                                    </span>
                                    {product.originalPrice && (
                                      <span className="font-mono-tabular text-xs text-[#243B70]/45 line-through">
                                        {formatINR(product.originalPrice)}
                                      </span>
                                    )}
                                  </div>

                                  <div className="mt-3 grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdd(product)}
                                      className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] px-2.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-95 whitespace-nowrap"
                                    >
                                      {isAdded ? (
                                        <Check className="h-3.5 w-3.5 text-[#D7F7E8]" />
                                      ) : (
                                        <ShoppingBag className="h-3.5 w-3.5 text-[#DDF3FF]" />
                                      )}
                                      {isAdded ? 'Added' : 'Add to Cart'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onLocateStore(product.storeId, product.floor, product.id)
                                      }
                                      className="flex min-h-[36px] items-center justify-center gap-1 rounded-xl border border-[#A9DCFF] bg-[#F0F9FF] px-2.5 py-1.5 text-xs font-bold text-[#164E8A] transition-colors hover:bg-[#DDF3FF] whitespace-nowrap"
                                    >
                                      <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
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
                            className="flex items-center justify-between gap-3 rounded-2xl border border-[#C6BAFF] bg-white p-3.5 shadow-xs"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <StoreBrandLogo
                                storeId={store.id}
                                name={store.name}
                                accentColor={store.accentColor}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1 text-[11px] font-bold text-[#3B267D]">
                                  <span className="truncate">
                                    Floor {store.floor} · {store.unit}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate font-display text-sm font-extrabold text-[#243B70]">
                                  {store.name}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onLocateStore(store.id, store.floor)}
                              className="shrink-0 rounded-xl border border-[#A9DCFF] bg-[#DDF3FF] px-3 py-1.5 text-xs font-bold text-[#164E8A] hover:bg-[#BAE6FD]"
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
                            className="flex items-center justify-between gap-3 rounded-2xl border border-[#FFCBB8] bg-white p-3.5 shadow-xs"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <StoreBrandLogo
                                storeId={venue.brandKey}
                                name={venue.name}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1 text-[11px] font-bold text-[#8C2F12]">
                                  <span className="truncate">
                                    Floor {venue.floor} · ~{formatINR(venue.priceForTwo)} for two
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate font-display text-sm font-extrabold text-[#243B70]">
                                  {venue.name}
                                </p>
                                <p className="truncate text-xs text-[#243B70]/70">
                                  {venue.cuisineOrExperience}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onLocateStore(venue.storeId, venue.floor)}
                              className="shrink-0 rounded-xl border border-[#FFAD90] bg-[#FFF2EC] px-3 py-1.5 text-xs font-bold text-[#8C2F12] hover:bg-[#FFE2D6]"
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
                            className="rounded-xl border border-[#C6BAFF] bg-[#F3F0FF] px-3 py-1.5 text-xs font-bold text-[#3B267D] hover:bg-[#DCD5FF]"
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
            <div className="flex items-center gap-3 rounded-2xl border border-[#C6BAFF] bg-white px-4 py-3 text-sm font-medium text-[#243B70] shadow-xs">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#6366F1] border-t-transparent" />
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
          className="border-t border-[#C6BAFF]/60 bg-gradient-to-r from-[#F0F9FF] via-white to-[#F3F0FF] p-4"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'Find birthday gifts under ₹1,500.' or 'Compare wireless headphones under ₹18,000.'"
              className="h-12 flex-1 rounded-2xl border border-[#B9C9FF] bg-white px-4 text-sm text-[#243B70] placeholder:text-[#243B70]/45 focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#DCD5FF]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#8B5CF6] px-6 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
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
