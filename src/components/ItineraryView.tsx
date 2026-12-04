import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles,
  MapPin,
  Info,
  AlertTriangle,
  Wallet,
  Route,
  Plus,
  Minus,
  Trash2,
  Bookmark,
  Search,
  ArrowRightLeft,
  RotateCcw,
  ShoppingBag,
  CheckCircle2,
  FolderOpen,
  X,
  Layers,
} from 'lucide-react';
import {
  ALL_PRODUCT_CATEGORIES,
  FloorNumber,
  formatINR,
} from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';
import { ProductVisual } from './ProductVisual';
import {
  BudgetPlanItem,
  SavedShoppingPlan,
  buildSmartBudgetPlanFromCatalogue,
  calculateBudgetSummary,
  findCheaperAlternatives,
  getCategoryWiseRecommendations,
  validateBudgetInput,
} from '../utils/budgetPlannerEngine';

interface ItineraryViewProps {
  onSelectProduct: (product: Product) => void;
  onLocateStore: (storeId: string, floor: FloorNumber, productId?: string) => void;
  onAddToCart?: (product: Product) => void;
}

interface AiBudgetRecommendation {
  product: Product;
  requirementMatch: string;
  reason: string;
}

interface AiBudgetResponseState {
  summary: string;
  recommendations: AiBudgetRecommendation[];
  overBudgetAlternatives: BudgetPlanItem[];
  routeSummary: string;
  tips: string[];
  source: 'Gemini AI' | 'Smart Catalogue Engine';
}

const ACTIVE_PLAN_STORAGE_KEY = 'mallora_active_budget_plan_v1';
const SAVED_PLANS_STORAGE_KEY = 'mallora_saved_budget_plans_v1';

const BUDGET_PRESETS = [1500, 4000, 5000, 10000, 25000];

const SCENARIO_PRESETS = [
  {
    label: '₹4,000: Sneakers, perfume & gift',
    budget: 4000,
    requirements: 'I have ₹4,000. I want sneakers, perfume and a gift.',
  },
  {
    label: '₹1,500: Birthday gifts',
    budget: 1500,
    requirements: 'Find birthday gifts under ₹1,500.',
  },
  {
    label: '₹10,000: Clothes & footwear',
    budget: 10000,
    requirements: 'Plan shopping for ₹10,000 with clothes and footwear.',
  },
  {
    label: '₹18,000: Wireless headphones',
    budget: 18000,
    requirements: 'Compare wireless headphones under ₹18,000.',
  },
];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({
  onSelectProduct,
  onLocateStore,
  onAddToCart,
}) => {
  const initialDraft = useMemo(
    () =>
      readJsonStorage<{
        budgetInput: string;
        requirements: string;
        items: { productId: string; quantity: number; reason?: string }[];
      } | null>(ACTIVE_PLAN_STORAGE_KEY, null),
    []
  );

  const [budgetInput, setBudgetInput] = useState<string>(initialDraft?.budgetInput ?? '4000');
  const [requirements, setRequirements] = useState<string>(
    initialDraft?.requirements ?? 'I have ₹4,000. I want sneakers, perfume and a gift.'
  );
  const [planItems, setPlanItems] = useState<BudgetPlanItem[]>(() => {
    if (!initialDraft?.items) return [];
    const prodMap = new Map(MALL_PRODUCTS.map((p) => [p.id, p]));
    return initialDraft.items
      .map((entry) => {
        const product = prodMap.get(entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: Math.max(1, Math.floor(entry.quantity || 1)),
          reason: entry.reason,
        } as BudgetPlanItem;
      })
      .filter((x): x is BudgetPlanItem => Boolean(x));
  });
  const [overBudgetAlternatives, setOverBudgetAlternatives] = useState<BudgetPlanItem[]>([]);

  const [savedPlans, setSavedPlans] = useState<SavedShoppingPlan[]>(() =>
    readJsonStorage<SavedShoppingPlan[]>(SAVED_PLANS_STORAGE_KEY, [])
  );
  const [planNameInput, setPlanNameInput] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // AI Request, Fallback Notice & Cooldown States
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [aiResult, setAiResult] = useState<AiBudgetResponseState | null>(null);

  // Category-Wise Recommendations & Catalogue Picker States
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<string>('All');
  const [withinRemainingOnly, setWithinRemainingOnly] = useState(false);

  const aiPlanCacheRef = useRef<
    Map<
      string,
      {
        items: BudgetPlanItem[];
        alternatives: BudgetPlanItem[];
        result: AiBudgetResponseState;
      }
    >
  >(new Map());

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  // Persist active draft & saved plans in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        ACTIVE_PLAN_STORAGE_KEY,
        JSON.stringify({
          budgetInput,
          requirements,
          items: planItems.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
            reason: i.reason,
          })),
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [budgetInput, requirements, planItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PLANS_STORAGE_KEY, JSON.stringify(savedPlans));
    } catch {
      // ignore storage errors
    }
  }, [savedPlans]);

  // Pure JavaScript calculations for all totals, remaining budget, progress & warnings
  const summary = useMemo(
    () => calculateBudgetSummary(budgetInput, planItems),
    [budgetInput, planItems]
  );

  // Pure JavaScript cheaper alternative suggestions when over budget (or high spend)
  const cheaperAlternatives = useMemo(
    () => findCheaperAlternatives(planItems, summary.budget, summary.totalSpending),
    [planItems, summary.budget, summary.totalSpending]
  );

  // Category-wise recommendations strictly capped within remaining budget (never exceeds selected budget)
  const categoryRecommendations = useMemo(() => {
    if (!summary.isValidBudget || summary.remainingBudget <= 0) return [];
    const exclude = new Set(planItems.map((i) => i.product.id));
    const preferred = Array.from(new Set(planItems.map((i) => i.product.category)));
    return getCategoryWiseRecommendations(
      summary.budget,
      summary.remainingBudget,
      exclude,
      preferred
    );
  }, [summary.isValidBudget, summary.budget, summary.remainingBudget, planItems]);

  useEffect(() => {
    if (
      categoryRecommendations.length > 0 &&
      !categoryRecommendations.some((g) => g.category === activeCategoryTab)
    ) {
      setActiveCategoryTab(categoryRecommendations[0].category);
    }
  }, [categoryRecommendations, activeCategoryTab]);

  const activeCategoryGroup =
    categoryRecommendations.find((g) => g.category === activeCategoryTab) ??
    categoryRecommendations[0] ??
    null;

  const floorRoutePreview = useMemo(() => {
    const seen = new Set<string>();
    const stops: { floor: number; storeName: string }[] = [];
    for (const item of planItems) {
      if (!seen.has(item.product.storeId)) {
        seen.add(item.product.storeId);
        stops.push({ floor: item.product.floor, storeName: item.product.storeName });
      }
    }
    return stops
      .sort((a, b) => a.floor - b.floor)
      .map((s) => `Floor ${s.floor}: ${s.storeName}`)
      .join(' → ');
  }, [planItems]);

  // Live Catalogue Picker filtered items
  const catalogMatches = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return MALL_PRODUCTS.filter((p) => {
      if (catalogCategory !== 'All' && p.category !== catalogCategory) return false;
      if (
        withinRemainingOnly &&
        summary.isValidBudget &&
        p.price > Math.max(0, summary.remainingBudget)
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${p.name} ${p.brand} ${p.category} ${p.storeName} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
      .sort((a, b) => a.price - b.price)
      .slice(0, 12);
  }, [
    catalogSearch,
    catalogCategory,
    withinRemainingOnly,
    summary.isValidBudget,
    summary.remainingBudget,
  ]);

  // Shopping Plan Mutators
  const addProductToPlan = (product: Product, reason?: string) => {
    setPlanItems((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, quantity: 1, reason }];
    });
  };

  const updateItemQuantity = (productId: string, delta: number) => {
    setPlanItems((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeProductFromPlan = (productId: string) => {
    setPlanItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const swapWithCheaperAlternative = (targetId: string, alternative: Product) => {
    setPlanItems((prev) => {
      const targetItem = prev.find((i) => i.product.id === targetId);
      if (!targetItem) return prev;
      const existingAlt = prev.find((i) => i.product.id === alternative.id);
      if (existingAlt) {
        return prev
          .filter((i) => i.product.id !== targetId)
          .map((i) =>
            i.product.id === alternative.id
              ? { ...i, quantity: i.quantity + targetItem.quantity }
              : i
          );
      }
      return prev.map((i) =>
        i.product.id === targetId
          ? {
              product: alternative,
              quantity: i.quantity,
              reason: `Swapped for budget savings at ${alternative.storeName} (Floor ${alternative.floor}).`,
            }
          : i
      );
    });
  };

  const handleClearList = () => {
    setPlanItems([]);
    setOverBudgetAlternatives([]);
    setAiResult(null);
    setFallbackNotice(null);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (planItems.length === 0) return;
    const label =
      planNameInput.trim() ||
      `Mall Plan · ${formatINR(summary.totalSpending)} (${summary.totalItemCount} items)`;

    const newSaved: SavedShoppingPlan = {
      id: `plan-${Date.now()}`,
      name: label,
      savedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      budget: summary.isValidBudget ? summary.budget : summary.totalSpending,
      requirements,
      items: planItems.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        reason: i.reason,
      })),
    };
    setSavedPlans((prev) => [newSaved, ...prev].slice(0, 10));
    setPlanNameInput('');
    setSaveFeedback(`Saved "${label}" to this device`);
    window.setTimeout(() => setSaveFeedback(null), 2600);
  };

  const handleLoadSavedPlan = (plan: SavedShoppingPlan) => {
    const prodMap = new Map(MALL_PRODUCTS.map((p) => [p.id, p]));
    const loaded: BudgetPlanItem[] = plan.items
      .map((entry) => {
        const product = prodMap.get(entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: Math.max(1, entry.quantity),
          reason: entry.reason,
        } as BudgetPlanItem;
      })
      .filter((x): x is BudgetPlanItem => Boolean(x));

    setBudgetInput(String(plan.budget));
    setRequirements(plan.requirements);
    setPlanItems(loaded);
    setOverBudgetAlternatives([]);
    setValidationError(null);
    setFallbackNotice(null);
  };

  const handleDeleteSavedPlan = (planId: string) => {
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
  };

  const applyLocalCataloguePlan = (notice?: string | null) => {
    const check = validateBudgetInput(budgetInput);
    if (!check.valid) {
      setValidationError(check.error || 'Please enter a valid rupee budget.');
      return;
    }
    const localPlan = buildSmartBudgetPlanFromCatalogue(check.budget, requirements);
    setValidationError(null);
    setFallbackNotice(notice ?? null);
    setPlanItems(localPlan.items);
    setOverBudgetAlternatives(localPlan.overBudgetAlternatives);
    setAiResult({
      summary: localPlan.summary,
      recommendations: localPlan.items.map((item) => ({
        product: item.product,
        requirementMatch: item.product.category,
        reason:
          item.reason || `Matched from ${item.product.storeName} (Floor ${item.product.floor}).`,
      })),
      overBudgetAlternatives: localPlan.overBudgetAlternatives,
      routeSummary: localPlan.routeSummary,
      tips: localPlan.tips,
      source: 'Smart Catalogue Engine',
    });
  };

  const handleGeneratePlan = async (e?: React.FormEvent, isManualRetry = false) => {
    if (e) e.preventDefault();
    const budgetCheck = validateBudgetInput(budgetInput);
    if (!budgetCheck.valid) {
      setValidationError(budgetCheck.error || 'Please enter a valid budget.');
      return;
    }
    if (!requirements.trim()) {
      setValidationError(
        'Please describe what you want to purchase (e.g. "I have ₹4,000. I want sneakers, perfume and a gift.").'
      );
      return;
    }

    setValidationError(null);

    const cacheKey = `${budgetCheck.budget}:${requirements.trim().toLowerCase()}`;
    const cached = aiPlanCacheRef.current.get(cacheKey);
    if (cached && !isManualRetry) {
      setFallbackNotice(null);
      setPlanItems(cached.items);
      setOverBudgetAlternatives(cached.alternatives);
      setAiResult(cached.result);
      return;
    }

    // Respect active rate-limit cooldown by immediately serving local smart budget plan
    if (cooldownSeconds > 0 && !isManualRetry) {
      applyLocalCataloguePlan(
        `Instant MALLORA catalogue plan applied while AI planner resets (${cooldownSeconds}s).`
      );
      return;
    }

    setLoading(true);
    setFallbackNotice(null);

    try {
      const resp = await fetch('/api/ai/budget-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget: budgetCheck.budget,
          requirements: requirements.trim(),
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
        applyLocalCataloguePlan(
          resp.status === 429 || retryWait > 0
            ? 'AI Planner is experiencing high demand — automatically built your best in-budget plan from the MALLORA catalogue.'
            : 'AI Planner is temporarily unavailable — automatically built your best in-budget plan from the MALLORA catalogue.'
        );
        return;
      }

      const prodMap = new Map(MALL_PRODUCTS.map((p) => [p.id, p]));
      const rawRecs = Array.isArray(data.recommendations) ? data.recommendations : [];
      const resolvedRecs: AiBudgetRecommendation[] = [];

      // Strict client-side in-budget partition safeguard on top of server check
      let runningTotal = 0;
      const extraOverBudget: BudgetPlanItem[] = [];

      for (const rec of rawRecs) {
        const pid = typeof rec?.productId === 'string' ? rec.productId : '';
        const prod = prodMap.get(pid);
        if (prod) {
          const reason =
            typeof rec.reason === 'string'
              ? rec.reason
              : `Available at ${prod.storeName} on Floor ${prod.floor}.`;
          if (runningTotal + prod.price <= budgetCheck.budget) {
            runningTotal += prod.price;
            resolvedRecs.push({
              product: prod,
              requirementMatch:
                typeof rec.requirementMatch === 'string' ? rec.requirementMatch : prod.category,
              reason,
            });
          } else {
            extraOverBudget.push({
              product: prod,
              quantity: 1,
              reason: `Alternative (Exceeds ${formatINR(budgetCheck.budget)} limit): ${reason}`,
            });
          }
        }
      }

      const rawAlts = Array.isArray(data.overBudgetAlternatives)
        ? data.overBudgetAlternatives
        : [];
      for (const alt of rawAlts) {
        const pid = typeof alt?.productId === 'string' ? alt.productId : '';
        const prod = prodMap.get(pid);
        if (
          prod &&
          !resolvedRecs.some((r) => r.product.id === prod.id) &&
          !extraOverBudget.some((e) => e.product.id === prod.id)
        ) {
          extraOverBudget.push({
            product: prod,
            quantity: 1,
            reason:
              typeof alt.reason === 'string'
                ? alt.reason
                : `Alternative (Exceeds ${formatINR(budgetCheck.budget)} limit): Available at ${prod.storeName} (Floor ${prod.floor}).`,
          });
        }
      }

      if (resolvedRecs.length === 0 && extraOverBudget.length === 0) {
        applyLocalCataloguePlan(
          'Automatically matched verified in-budget products from the MALLORA catalogue.'
        );
        return;
      }

      const finalItems: BudgetPlanItem[] = resolvedRecs.map((r) => ({
        product: r.product,
        quantity: 1,
        reason: r.reason,
      }));

      const nextResult: AiBudgetResponseState = {
        summary:
          typeof data.summary === 'string' && data.summary.trim()
            ? data.summary
            : `Matched ${resolvedRecs.length} real MALLORA products totaling ${formatINR(runningTotal)} inside your ${formatINR(budgetCheck.budget)} budget.`,
        recommendations: resolvedRecs,
        overBudgetAlternatives: extraOverBudget,
        routeSummary: typeof data.routeSummary === 'string' ? data.routeSummary : '',
        tips: Array.isArray(data.tips)
          ? data.tips.filter((t): t is string => typeof t === 'string')
          : [],
        source: 'Gemini AI',
      };

      aiPlanCacheRef.current.set(cacheKey, {
        items: finalItems,
        alternatives: extraOverBudget,
        result: nextResult,
      });

      setPlanItems(finalItems);
      setOverBudgetAlternatives(extraOverBudget);
      setAiResult(nextResult);
    } catch {
      applyLocalCataloguePlan(
        'Connection interrupted — automatically built your best in-budget plan from the MALLORA catalogue.'
      );
    } finally {
      setLoading(false);
    }
  };

  const progressColor = summary.isOverBudget
    ? 'bg-rose-500'
    : summary.usagePercent >= 85
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const clampedBarWidth = Math.min(100, Math.max(0, summary.usagePercent));

  return (
    <div className="space-y-8 pb-16 pt-2">
      {/* Banner Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#B9C9FF]/70 bg-gradient-to-br from-[#D7F7E8] via-[#DDF3FF] to-[#DCD5FF] p-6 text-[#243B70] shadow-xs sm:flex-row sm:items-end sm:p-8">
        <div>
          <p className="text-xs font-bold text-[#4F46E5]">
            Smart Budget Guard + Exact JavaScript Billing · 155+ Products
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#243B70] sm:text-3xl">
            MALLORA Smart Budget Planner
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#243B70]/80">
            Enter your rupee budget and shopping list—get verified in-budget matches, category-wise picks, live quantity controls, and one-click cheaper swaps.
          </p>
        </div>
        <span className="shrink-0 rounded-xl border border-[#B9C9FF] bg-white/85 px-3.5 py-2 font-mono-tabular text-xs font-bold text-[#243B70]">
          42 Stores · Floor 1–3
        </span>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Budget Input, Requirements Form & Live Summary */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={(e) => handleGeneratePlan(e)}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            {/* Budget Input */}
            <div>
              <label
                htmlFor="budget-planner-amount"
                className="block text-xs font-bold text-[#243B70]"
              >
                Total Shopping Budget (₹)
              </label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-tabular text-sm font-bold text-violet-700">
                  ₹
                </span>
                <input
                  id="budget-planner-amount"
                  type="number"
                  inputMode="numeric"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder="Enter budget (e.g. 4000)"
                  className={`h-11 w-full rounded-xl border bg-slate-50 pl-8 pr-4 font-mono-tabular text-sm font-semibold text-[#243B70] focus:outline-none ${
                    !summary.isValidBudget
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-violet-500'
                  }`}
                />
              </div>
              {(summary.budgetError || validationError) && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                  {validationError || summary.budgetError}
                </p>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setBudgetInput(String(preset));
                      setValidationError(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-mono-tabular text-xs font-semibold transition-colors ${
                      summary.budget === preset && summary.isValidBudget
                        ? 'bg-[#243B70] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {formatINR(preset)}
                  </button>
                ))}
              </div>
            </div>

            {/* Shopping Requirements */}
            <div>
              <label
                htmlFor="budget-planner-req"
                className="block text-xs font-bold text-[#243B70]"
              >
                What do you want to purchase?
              </label>
              <textarea
                id="budget-planner-req"
                rows={3}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder='e.g., "I have ₹4,000. I want sneakers, perfume and a gift."'
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-[#243B70] placeholder:text-slate-400 focus:border-violet-500 focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SCENARIO_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setBudgetInput(String(preset.budget));
                      setRequirements(preset.requirements);
                      setValidationError(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-violet-400 hover:text-violet-800"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? 'Building Smart Plan...' : 'Build Smart Plan'}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => applyLocalCataloguePlan(null)}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-[#243B70] hover:border-violet-400 hover:bg-violet-50 disabled:opacity-60"
              >
                <Search className="h-3.5 w-3.5 text-violet-700" />
                Instant Match
              </button>
            </div>
          </form>

          {/* Live Budget Meter & Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70]">
                <Wallet className="h-4 w-4 text-cyan-600" />
                Live Budget Summary
              </h2>
              <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                {summary.totalItemCount} {summary.totalItemCount === 1 ? 'item' : 'items'} (
                {summary.uniqueProductCount} unique)
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-medium text-slate-500">Budget</p>
                <p className="mt-1 font-mono-tabular text-sm font-bold text-[#243B70]">
                  {summary.isValidBudget ? formatINR(summary.budget) : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-medium text-slate-500">Total Cost</p>
                <p className="mt-1 font-mono-tabular text-sm font-bold text-[#243B70]">
                  {formatINR(summary.totalSpending)}
                </p>
              </div>
              <div
                className={`rounded-xl p-3 ${
                  summary.isOverBudget ? 'bg-rose-50' : 'bg-emerald-50'
                }`}
              >
                <p
                  className={`text-[11px] font-medium ${
                    summary.isOverBudget ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {summary.isOverBudget ? 'Over Budget' : 'Remaining'}
                </p>
                <p
                  className={`mt-1 font-mono-tabular text-sm font-bold ${
                    summary.isOverBudget ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {summary.isValidBudget
                    ? summary.isOverBudget
                      ? `+${formatINR(summary.overBudgetAmount)}`
                      : formatINR(summary.remainingBudget)
                    : '—'}
                </p>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">Budget Usage</span>
                <span
                  className={`font-mono-tabular font-bold ${
                    summary.isOverBudget ? 'text-rose-600' : 'text-[#243B70]'
                  }`}
                >
                  {summary.isValidBudget ? `${summary.usagePercent}%` : '0%'}
                </span>
              </div>
              <div
                className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={summary.usagePercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Budget usage percentage"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                  style={{ width: `${clampedBarWidth}%` }}
                />
              </div>
            </div>

            {floorRoutePreview && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2.5 text-xs text-[#243B70]">
                <Route className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-700" />
                <span>
                  <strong>Mall Route:</strong> {floorRoutePreview}
                </span>
              </div>
            )}

            {/* Save Plan to localStorage */}
            <form onSubmit={handleSavePlan} className="mt-4 border-t border-slate-100 pt-4">
              <label
                htmlFor="save-plan-name"
                className="block text-[11px] font-semibold text-slate-600"
              >
                Save Shopping Plan (Browser Local Storage)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="save-plan-name"
                  type="text"
                  value={planNameInput}
                  onChange={(e) => setPlanNameInput(e.target.value)}
                  placeholder="Plan name (optional)..."
                  className="h-9 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={planItems.length === 0}
                  className="flex h-9 items-center gap-1.5 rounded-xl bg-[#243B70] px-3.5 text-xs font-semibold text-white hover:bg-[#1b2d56] disabled:opacity-40 whitespace-nowrap"
                >
                  <Bookmark className="h-3.5 w-3.5 text-cyan-300" />
                  Save Plan
                </button>
              </div>
              {saveFeedback && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {saveFeedback}
                </p>
              )}
            </form>
          </div>

          {/* Saved Shopping Plans */}
          {savedPlans.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#243B70]">
                <FolderOpen className="h-4 w-4 text-violet-600" />
                Saved Shopping Plans ({savedPlans.length})
              </h3>
              <div className="mt-3 space-y-2">
                {savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#243B70]">{plan.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Budget {formatINR(plan.budget)} ·{' '}
                        {plan.items.reduce((s, i) => s + i.quantity, 0)} items · {plan.savedAt}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedPlan(plan)}
                        className="rounded-lg bg-[#243B70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1b2d56]"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedPlan(plan.id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        aria-label={`Delete saved plan ${plan.name}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Calm Fallback Notice, Budget Guard, Active List, Over-Budget Alternatives, Category-Wise Picks & Full Catalogue */}
        <div className="space-y-6 lg:col-span-7">
          {/* Calm Non-Technical Fallback Notice + Retry Countdown */}
          {fallbackNotice && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-200 bg-cyan-50/80 p-4 text-xs text-[#243B70]">
              <div className="flex items-center gap-2.5">
                <Info className="h-4 w-4 shrink-0 text-cyan-700" />
                <span className="leading-relaxed">{fallbackNotice}</span>
              </div>
              <button
                type="button"
                disabled={loading || cooldownSeconds > 0}
                onClick={() => handleGeneratePlan(undefined, true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#243B70] transition-colors hover:bg-cyan-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cyan-700" />
                {cooldownSeconds > 0 ? `Retry AI (${cooldownSeconds}s)` : 'Retry AI'}
              </button>
            </div>
          )}

          {/* Budget Exceeded Warning Banner */}
          {summary.isOverBudget && (
            <div
              className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-950 shadow-xs"
              role="alert"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <h3 className="font-display text-sm font-bold text-rose-900">
                    Budget Exceeded by {formatINR(summary.overBudgetAmount)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-rose-800">
                    Your current shopping list totals{' '}
                    <span className="font-mono-tabular font-bold">
                      {formatINR(summary.totalSpending)}
                    </span>{' '}
                    against your{' '}
                    <span className="font-mono-tabular font-bold">{formatINR(summary.budget)}</span>{' '}
                    budget. Adjust quantities, remove an item, or swap to one of the cheaper catalogue alternatives below.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AI Plan Explanation Banner */}
          {aiResult && (
            <div className="rounded-2xl border border-violet-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-violet-700">
                  <Sparkles className="h-4 w-4 text-cyan-600" />
                  Smart Selection Rationale · {aiResult.source}
                </span>
                <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                  {aiResult.recommendations.length} in-budget matches
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#243B70]">{aiResult.summary}</p>
              {aiResult.tips.length > 0 && (
                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                  {aiResult.tips.map((tip) => (
                    <li key={tip}>· {tip}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Active Shopping Plan List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#243B70]">
                  Active Shopping Plan ({summary.totalItemCount})
                </h2>
                <p className="text-xs text-slate-500">
                  Add, remove, or change item quantities—totals update automatically in JavaScript.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onAddToCart && planItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      planItems.forEach((item) => {
                        for (let i = 0; i < item.quantity; i++) {
                          onAddToCart(item.product);
                        }
                      });
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-[#243B70] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1b2d56]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-cyan-300" />
                    Add All to Cart
                  </button>
                )}
                {planItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearList}
                    className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear List
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center py-8 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />
                <p className="mt-3 font-display text-sm font-bold text-[#243B70]">
                  Matching real MALLORA products to your budget...
                </p>
              </div>
            ) : planItems.length === 0 ? (
              <div className="py-10 text-center">
                <Wallet className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-3 font-display text-base font-bold text-[#243B70]">
                  Your shopping plan is empty
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Click <strong>Build Smart Plan</strong>, <strong>Instant Match</strong>, or pick products from Category-Wise Recommendations below.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {planItems.map((item) => {
                  const lineTotal = item.product.price * item.quantity;
                  return (
                    <div
                      key={item.product.id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item.product)}
                          className="shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white"
                        >
                          <ProductVisual
                            image={item.product.image}
                            artworkType={item.product.artworkType}
                            colorHex={item.product.colorHex}
                            secondaryHex={item.product.secondaryHex}
                            alt={item.product.name}
                            className="h-20 w-20"
                          />
                        </button>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700">
                            {item.product.brand} · {item.product.category}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(item.product)}
                            className="mt-0.5 text-left font-display text-sm font-bold text-[#243B70] hover:text-violet-700"
                          >
                            {item.product.name}
                          </button>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <MapPin className="h-3 w-3 text-cyan-600" />
                            <span>
                              {item.product.storeName} · Floor {item.product.floor} (
                              {item.product.storeLocation})
                            </span>
                          </p>
                          {item.reason && (
                            <p className="mt-1 text-[11px] leading-snug text-slate-600">
                              {item.reason}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <p className="font-mono-tabular text-sm font-bold text-[#243B70]">
                            {formatINR(lineTotal)}
                          </p>
                          {item.quantity > 1 && (
                            <p className="font-mono-tabular text-[11px] text-slate-500">
                              {formatINR(item.product.price)} × {item.quantity}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(item.product.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                            aria-label={`Decrease quantity for ${item.product.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center font-mono-tabular text-xs font-bold text-[#243B70]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(item.product.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                            aria-label={`Increase quantity for ${item.product.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onLocateStore(item.product.storeId, item.product.floor, item.product.id)
                            }
                            className="ml-1 flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-[#243B70] hover:border-cyan-500"
                            title="Find in Mall"
                          >
                            <MapPin className="h-3 w-3 text-cyan-600" />
                            Map
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProductFromPlan(item.product.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remove ${item.product.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Labelled Over-Budget Alternatives (Shown ONLY as clearly labelled stretch alternatives) */}
          {overBudgetAlternatives.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 shadow-xs">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-amber-950">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Over-Budget Alternatives (Exceeds Your {formatINR(summary.budget)} Limit)
              </h3>
              <p className="mt-0.5 text-xs text-amber-900">
                Held outside your active plan to protect your budget. Add manually only if you wish to stretch your spend.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {overBudgetAlternatives.map((alt) => (
                  <div
                    key={alt.product.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <ProductVisual
                        image={alt.product.image}
                        artworkType={alt.product.artworkType}
                        colorHex={alt.product.colorHex}
                        secondaryHex={alt.product.secondaryHex}
                        alt={alt.product.name}
                        className="h-14 w-14 shrink-0 rounded-lg border border-slate-100"
                      />
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                          Alternative · Exceeds Budget
                        </span>
                        <p className="mt-0.5 truncate text-xs font-bold text-[#243B70]">
                          {alt.product.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {alt.product.storeName} · Floor {alt.product.floor} ·{' '}
                          <span className="font-mono-tabular font-bold text-[#243B70]">
                            {formatINR(alt.product.price)}
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addProductToPlan(alt.product, alt.reason)}
                      className="shrink-0 rounded-lg border border-amber-400 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-950 hover:bg-amber-100"
                    >
                      Add Anyway
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cheaper Alternatives Section */}
          {planItems.length > 0 && cheaperAlternatives.length > 0 && (
            <div
              className={`rounded-2xl border p-5 shadow-xs ${
                summary.isOverBudget
                  ? 'border-amber-300 bg-amber-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70]">
                    <ArrowRightLeft className="h-4 w-4 text-violet-600" />
                    {summary.isOverBudget
                      ? 'Cheaper Catalogue Alternatives to Fit Your Budget'
                      : 'Want to Save Even More? Cheaper Options Available'}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    One-click swaps from the real MALLORA catalogue that lower your total bill.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {cheaperAlternatives.map((alt) => (
                  <div
                    key={`${alt.targetProduct.id}->${alt.alternative.id}`}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <ProductVisual
                        image={alt.alternative.image}
                        artworkType={alt.alternative.artworkType}
                        colorHex={alt.alternative.colorHex}
                        secondaryHex={alt.alternative.secondaryHex}
                        alt={alt.alternative.name}
                        className="h-16 w-16 shrink-0 rounded-lg border border-slate-100"
                      />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase text-emerald-700">
                          Save {formatINR(alt.savingsPerUnit)} vs {alt.targetProduct.name.slice(0, 22)}
                          ...
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs font-bold text-[#243B70]">
                          {alt.alternative.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {alt.alternative.storeName} · Floor {alt.alternative.floor} ·{' '}
                          <span className="font-mono-tabular font-bold text-[#243B70]">
                            {formatINR(alt.alternative.price)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <span className="font-mono-tabular text-[11px] font-semibold text-slate-600">
                        New total: {formatINR(alt.newProjectedTotal)}
                        {alt.bringsWithinBudget && summary.isOverBudget && (
                          <span className="ml-1 text-emerald-700">(Fits budget!)</span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          swapWithCheaperAlternative(alt.targetProduct.id, alt.alternative)
                        }
                        className="rounded-lg bg-[#243B70] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1b2d56] whitespace-nowrap"
                      >
                        Swap & Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category-Wise Shopping Recommendations (Strictly <= Remaining Budget) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#243B70]">
                  <Layers className="h-4 w-4 text-cyan-600" />
                  Category-Wise Recommendations Within Budget
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {summary.isValidBudget && summary.remainingBudget > 0
                    ? `Only showing real products priced at or below your ${formatINR(Math.min(summary.budget, summary.remainingBudget))} remaining balance.`
                    : 'Only products inside your remaining rupee balance appear here.'}
                </p>
              </div>
              {summary.isValidBudget && summary.remainingBudget > 0 && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono-tabular text-xs font-bold text-emerald-800">
                  Cap: {formatINR(Math.min(summary.budget, summary.remainingBudget))}
                </span>
              )}
            </div>

            {categoryRecommendations.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                {summary.isOverBudget
                  ? 'Your current list exceeds your budget—swap to cheaper alternatives or remove an item to unlock category-wise picks.'
                  : 'Your budget is nearly fully allocated. Remove an item or raise your budget to view additional category-wise picks.'}
              </p>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {categoryRecommendations.map((group) => (
                    <button
                      key={group.category}
                      type="button"
                      onClick={() => setActiveCategoryTab(group.category)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        activeCategoryGroup?.category === group.category
                          ? 'bg-[#243B70] text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-400'
                      }`}
                    >
                      {group.category} ({group.products.length})
                    </button>
                  ))}
                </div>

                {activeCategoryGroup && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeCategoryGroup.products.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(prod)}
                            className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white"
                          >
                            <ProductVisual
                              image={prod.image}
                              artworkType={prod.artworkType}
                              colorHex={prod.colorHex}
                              secondaryHex={prod.secondaryHex}
                              alt={prod.name}
                              className="h-14 w-14"
                            />
                          </button>
                          <div className="min-w-0">
                            <p className="truncate text-[10px] font-bold uppercase text-violet-700">
                              {prod.brand}
                            </p>
                            <button
                              type="button"
                              onClick={() => onSelectProduct(prod)}
                              className="truncate text-left text-xs font-bold text-[#243B70] hover:text-violet-700"
                            >
                              {prod.name}
                            </button>
                            <p className="truncate text-[11px] text-slate-500">
                              {prod.storeName} · F{prod.floor} ·{' '}
                              <span className="font-mono-tabular font-bold text-[#243B70]">
                                {formatINR(prod.price)}
                              </span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addProductToPlan(
                              prod,
                              `Added from ${activeCategoryGroup.category} (${prod.storeName}, Floor ${prod.floor}).`
                            )
                          }
                          className="flex shrink-0 items-center gap-1 rounded-lg bg-[#243B70] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1b2d56]"
                        >
                          <Plus className="h-3.5 w-3.5 text-cyan-300" />
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Add Products from MALLORA Catalogue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-bold text-[#243B70]">
                  Add Products from MALLORA Catalogue
                </h3>
                <p className="text-xs text-slate-500">
                  Browse all 155 products across 42 stores to add directly to your budget plan.
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#243B70]">
                <input
                  type="checkbox"
                  checked={withinRemainingOnly}
                  onChange={(e) => setWithinRemainingOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                />
                Within remaining budget
              </label>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search sneakers, perfume, watch, gift, store..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-[#243B70] focus:border-violet-500 focus:outline-none"
                />
              </div>
              <select
                value={catalogCategory}
                onChange={(e) => setCatalogCategory(e.target.value)}
                aria-label="Filter catalogue by category"
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#243B70] focus:border-violet-500 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {ALL_PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {catalogMatches.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No catalogue items match this filter. Try clearing the search or unchecking "Within remaining budget".
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {catalogMatches.map((prod) => {
                  const inPlan = planItems.find((i) => i.product.id === prod.id);
                  return (
                    <div
                      key={prod.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(prod)}
                          className="shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white"
                        >
                          <ProductVisual
                            image={prod.image}
                            artworkType={prod.artworkType}
                            colorHex={prod.colorHex}
                            secondaryHex={prod.secondaryHex}
                            alt={prod.name}
                            className="h-14 w-14"
                          />
                        </button>
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-bold uppercase text-violet-700">
                            {prod.brand}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectProduct(prod)}
                            className="truncate text-left text-xs font-bold text-[#243B70] hover:text-violet-700"
                          >
                            {prod.name}
                          </button>
                          <p className="truncate text-[11px] text-slate-500">
                            {prod.storeName} · F{prod.floor} ·{' '}
                            <span className="font-mono-tabular font-bold text-[#243B70]">
                              {formatINR(prod.price)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => addProductToPlan(prod)}
                        className="flex shrink-0 items-center gap-1 rounded-lg bg-[#243B70] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1b2d56]"
                      >
                        <Plus className="h-3.5 w-3.5 text-cyan-300" />
                        {inPlan ? `Add (${inPlan.quantity})` : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
