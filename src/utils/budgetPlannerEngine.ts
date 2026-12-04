import { DINING_VENUES, MALL_STORES, formatINR } from '../data/mallData';
import { MALL_PRODUCTS, Product } from '../data/productsData';

export interface BudgetPlanItem {
  product: Product;
  quantity: number;
  reason?: string;
}

export interface BudgetSummary {
  isValidBudget: boolean;
  budgetError: string | null;
  budget: number;
  totalSpending: number;
  remainingBudget: number;
  totalItemCount: number;
  uniqueProductCount: number;
  usagePercent: number;
  isOverBudget: boolean;
  overBudgetAmount: number;
}

export interface CheaperAlternativeSuggestion {
  targetProduct: Product;
  alternative: Product;
  savingsPerUnit: number;
  newProjectedTotal: number;
  bringsWithinBudget: boolean;
}

export interface SavedShoppingPlan {
  id: string;
  name: string;
  savedAt: string;
  budget: number;
  requirements: string;
  items: { productId: string; quantity: number; reason?: string }[];
}

export interface CategoryRecommendationGroup {
  category: string;
  products: Product[];
}

export function validateBudgetInput(rawValue: string | number): {
  valid: boolean;
  budget: number;
  error: string | null;
} {
  const num =
    typeof rawValue === 'number'
      ? rawValue
      : Number(String(rawValue).replace(/,/g, '').trim());
  if (!Number.isFinite(num) || String(rawValue).trim() === '') {
    return {
      valid: false,
      budget: 0,
      error: 'Please enter a valid budget amount in Indian rupees (₹).',
    };
  }
  if (num <= 0) {
    return {
      valid: false,
      budget: 0,
      error: 'Budget must be greater than ₹0. Try ₹2,000, ₹4,000, or ₹10,000.',
    };
  }
  if (num < 200) {
    return {
      valid: false,
      budget: num,
      error: 'Minimum shopping plan budget is ₹200.',
    };
  }
  if (num > 500000) {
    return {
      valid: false,
      budget: num,
      error: 'Maximum single-trip planner budget is ₹5,00,000.',
    };
  }
  return {
    valid: true,
    budget: Math.round(num),
    error: null,
  };
}

/**
 * Computes all prices, totals, remaining budget, and usage metrics strictly in JavaScript.
 */
export function calculateBudgetSummary(
  budgetInput: string | number,
  items: BudgetPlanItem[]
): BudgetSummary {
  const validation = validateBudgetInput(budgetInput);
  const safeBudget = validation.valid
    ? validation.budget
    : Math.max(0, Number(budgetInput) || 0);

  const totalSpending = items.reduce(
    (sum, item) => sum + item.product.price * Math.max(0, Math.floor(item.quantity)),
    0
  );
  const totalItemCount = items.reduce(
    (sum, item) => sum + Math.max(0, Math.floor(item.quantity)),
    0
  );
  const remainingBudget = safeBudget - totalSpending;
  const isOverBudget = validation.valid && totalSpending > safeBudget;
  const overBudgetAmount = isOverBudget ? totalSpending - safeBudget : 0;
  const usagePercent =
    validation.valid && safeBudget > 0 ? Math.round((totalSpending / safeBudget) * 100) : 0;

  return {
    isValidBudget: validation.valid,
    budgetError: validation.error,
    budget: safeBudget,
    totalSpending,
    remainingBudget,
    totalItemCount,
    uniqueProductCount: items.length,
    usagePercent,
    isOverBudget,
    overBudgetAmount,
  };
}

/**
 * Searches MALL_PRODUCTS in JavaScript for real cheaper alternatives to items in the shopping plan.
 */
export function findCheaperAlternatives(
  items: BudgetPlanItem[],
  budget: number,
  currentTotal: number
): CheaperAlternativeSuggestion[] {
  if (items.length === 0) return [];
  const inPlanIds = new Set(items.map((i) => i.product.id));
  const suggestions: CheaperAlternativeSuggestion[] = [];

  const sortedPlan = [...items].sort(
    (a, b) => b.product.price * b.quantity - a.product.price * a.quantity
  );

  for (const item of sortedPlan) {
    const candidates = MALL_PRODUCTS.filter(
      (p) =>
        p.category === item.product.category &&
        p.id !== item.product.id &&
        !inPlanIds.has(p.id) &&
        p.price < item.product.price
    ).sort((a, b) => {
      const projA = currentTotal - (item.product.price - a.price) * item.quantity;
      const projB = currentTotal - (item.product.price - b.price) * item.quantity;
      const aFits = projA <= budget ? 1 : 0;
      const bFits = projB <= budget ? 1 : 0;
      if (aFits !== bFits) return bFits - aFits;
      return a.price - b.price;
    });

    const bestAlt = candidates[0];
    if (bestAlt) {
      const savingsPerUnit = item.product.price - bestAlt.price;
      const newProjectedTotal = currentTotal - savingsPerUnit * item.quantity;
      suggestions.push({
        targetProduct: item.product,
        alternative: bestAlt,
        savingsPerUnit,
        newProjectedTotal,
        bringsWithinBudget: budget > 0 && newProjectedTotal <= budget,
      });
    }
  }

  return suggestions.slice(0, 4);
}

interface IntentSlot {
  key: string;
  label: string;
  filter: (p: Product) => boolean;
  preferMatch?: (p: Product) => boolean;
}

const INTENT_SLOTS: { triggers: string[]; slot: IntentSlot }[] = [
  {
    triggers: ['sneaker', 'shoe', 'footwear', 'runner', 'trainer', 'loafer', 'sandal', 'kicks'],
    slot: {
      key: 'footwear',
      label: 'Sneakers & Footwear',
      filter: (p) => p.category === 'Sneakers and footwear',
      preferMatch: (p) => /sneaker|runner|shoe|trainer|court|low-top|slip-on/i.test(p.name),
    },
  },
  {
    triggers: ['perfume', 'fragrance', 'scent', 'cologne', 'edp', 'mist', 'deo'],
    slot: {
      key: 'perfumes',
      label: 'Perfumes',
      filter: (p) => p.category === 'Perfumes',
    },
  },
  {
    triggers: ['watch', 'timepiece', 'smartwatch', 'chronograph'],
    slot: {
      key: 'watches',
      label: 'Watches',
      filter: (p) => p.category === 'Watches',
    },
  },
  {
    triggers: ['headphone', 'headphones', 'earbud', 'earbuds', 'earphone', 'earphones', 'anc', 'audio'],
    slot: {
      key: 'audio',
      label: 'Headphones & Wireless Audio',
      filter: (p) =>
        p.category === 'Electronics' &&
        /\b(headphones?|earbuds?|earphones?|speakers?|anc)\b/i.test(p.name),
      preferMatch: (p) => /\b(headphones?|earbuds?|earphones?|anc)\b/i.test(p.name),
    },
  },
  {
    triggers: ['speaker', 'electronic', 'keyboard', 'tech', 'gadget', 'laptop', 'monitor', 'mouse', 'purifier'],
    slot: {
      key: 'electronics',
      label: 'Electronics',
      filter: (p) => p.category === 'Electronics',
    },
  },
  {
    triggers: ['phone', 'smartphone', 'charger', 'power bank', 'case', 'mobile'],
    slot: {
      key: 'smartphones',
      label: 'Smartphones & Accessories',
      filter: (p) => p.category === 'Smartphones and accessories',
    },
  },
  {
    triggers: ['beauty', 'skincare', 'serum', 'makeup', 'lip', 'cleanser', 'moisturizer'],
    slot: {
      key: 'beauty',
      label: 'Beauty & Skincare',
      filter: (p) => p.category === 'Beauty and skincare',
    },
  },
  {
    triggers: ['jewel', 'jewellery', 'jewelry', 'earring', 'ring', 'bracelet', 'necklace', 'gold', 'diamond'],
    slot: {
      key: 'jewellery',
      label: 'Jewellery',
      filter: (p) => p.category === 'Jewellery',
    },
  },
  {
    triggers: ['bag', 'backpack', 'tote', 'luggage', 'suitcase', 'wallet', 'duffel'],
    slot: {
      key: 'bags',
      label: 'Bags & Luggage',
      filter: (p) => p.category === 'Bags and luggage',
    },
  },
  {
    triggers: ['shirt', 't-shirt', 'tee', 'jeans', 'trouser', 'chino', 'hoodie', 'men', "men's", 'mens'],
    slot: {
      key: 'mens',
      label: "Men's Fashion",
      filter: (p) => p.category === "Men's fashion",
    },
  },
  {
    triggers: ['dress', 'kurta', 'saree', 'women', "women's", 'womens', 'handbag', 'blazer', 'stole', 'vest'],
    slot: {
      key: 'womens',
      label: "Women's Fashion",
      filter: (p) => p.category === "Women's fashion",
    },
  },
  {
    triggers: ['kid', 'kids', "kid's", 'children', 'toddler'],
    slot: {
      key: 'kids',
      label: "Kids' Fashion",
      filter: (p) => p.category === "Kids' fashion",
    },
  },
  {
    triggers: ['cloth', 'clothes', 'clothing', 'apparel', 'outfit', 'wear', 'fashion'],
    slot: {
      key: 'clothes',
      label: 'Clothes & Apparel',
      filter: (p) =>
        p.category === "Men's fashion" ||
        p.category === "Women's fashion" ||
        p.category === "Kids' fashion",
      preferMatch: (p) =>
        p.category === "Men's fashion" || p.category === "Women's fashion",
    },
  },
  {
    triggers: ['toy', 'lego', 'game', 'puzzle', 'board game'],
    slot: {
      key: 'toys',
      label: 'Toys & Games',
      filter: (p) => p.category === 'Toys and games',
    },
  },
  {
    triggers: ['book', 'journal', 'planner', 'stationery', 'pen', 'notebook'],
    slot: {
      key: 'books',
      label: 'Books & Stationery',
      filter: (p) => p.category === 'Books and stationery',
    },
  },
  {
    triggers: ['home', 'decor', 'lamp', 'candle', 'cushion', 'vase'],
    slot: {
      key: 'decor',
      label: 'Home Decor',
      filter: (p) => p.category === 'Home decor',
    },
  },
  {
    triggers: ['kitchen', 'mug', 'bottle', 'fryer', 'kettle', 'cook'],
    slot: {
      key: 'kitchen',
      label: 'Kitchen Products',
      filter: (p) => p.category === 'Kitchen products',
    },
  },
  {
    triggers: ['sport', 'fitness', 'yoga', 'dumbbell', 'gym', 'cricket', 'badminton'],
    slot: {
      key: 'sports',
      label: 'Sports & Fitness',
      filter: (p) => p.category === 'Sports and fitness',
    },
  },
  {
    triggers: ['grocery', 'tea', 'coffee', 'chocolate', 'honey', 'olive', 'snack'],
    slot: {
      key: 'grocery',
      label: 'Grocery & Gourmet',
      filter: (p) => p.category === 'Grocery and daily essentials',
    },
  },
  {
    triggers: ['gift', 'birthday', 'present', 'anniversary', 'hamper', 'surprise'],
    slot: {
      key: 'gift',
      label: 'Birthday & Gift Idea',
      filter: (p) =>
        p.category === 'Gifts and lifestyle' ||
        (Boolean(p.giftFriendly) && p.category !== 'Grocery and daily essentials'),
      preferMatch: (p) =>
        p.category === 'Gifts and lifestyle' ||
        /birthday|gift|hamper|truffle|lamp|clock|journal/i.test(p.name),
    },
  },
];

function matchesTrigger(query: string, trigger: string): boolean {
  const escaped = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}(?:es|s|'s)?\\b`, 'i').test(query);
}

function detectSlotsFromText(rawText: string): IntentSlot[] {
  const q = rawText.toLowerCase();
  const matched: IntentSlot[] = [];
  const seenKeys = new Set<string>();

  for (const entry of INTENT_SLOTS) {
    if (entry.triggers.some((t) => matchesTrigger(q, t))) {
      // Avoid adding generic 'clothes' if specific men's/women's/kids' already matched
      if (
        entry.slot.key === 'clothes' &&
        (seenKeys.has('mens') || seenKeys.has('womens') || seenKeys.has('kids'))
      ) {
        continue;
      }
      // Avoid adding generic 'electronics' if 'audio' already matched unless specific tech keyword used
      if (entry.slot.key === 'electronics' && seenKeys.has('audio')) {
        continue;
      }
      if (!seenKeys.has(entry.slot.key)) {
        seenKeys.add(entry.slot.key);
        matched.push(entry.slot);
      }
    }
  }

  // If the shopper asked for "clothes" (plural) without gender specified and wants broad apparel,
  // allow adding a second apparel slot from Women's/Men's fashion if they only had 1-2 slots total.
  if (seenKeys.has('clothes') && /\bclothes\b|\boutfits\b|\bapparel\b/i.test(q)) {
    const mensSlot = INTENT_SLOTS.find((s) => s.slot.key === 'mens')?.slot;
    const womensSlot = INTENT_SLOTS.find((s) => s.slot.key === 'womens')?.slot;
    if (mensSlot && womensSlot) {
      const idx = matched.findIndex((s) => s.key === 'clothes');
      if (idx !== -1) {
        matched.splice(idx, 1, mensSlot, womensSlot);
      }
    }
  }

  return matched;
}

/**
 * Deterministic JavaScript multi-item budget planner using real MALL_PRODUCTS.
 * Guarantees exact catalogue prices, NEVER places items exceeding `budget` into primary `items`,
 * and puts any stretch categories into `overBudgetAlternatives` clearly labelled as alternatives.
 */
export function buildSmartBudgetPlanFromCatalogue(
  budget: number,
  requirements: string
): {
  summary: string;
  items: BudgetPlanItem[];
  overBudgetAlternatives: BudgetPlanItem[];
  routeSummary: string;
  tips: string[];
} {
  const q = requirements.toLowerCase();
  const matchedSlots = detectSlotsFromText(q);

  if (matchedSlots.length === 0) {
    const words = q
      .replace(/[₹,?.!]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !/^\d+$/.test(w));

    const directMatches = MALL_PRODUCTS.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.storeName} ${p.description}`.toLowerCase();
      return words.some((w) => hay.includes(w));
    }).sort((a, b) => a.price - b.price);

    const picked: BudgetPlanItem[] = [];
    const overBudgetAlternatives: BudgetPlanItem[] = [];
    let running = 0;
    const pool =
      directMatches.length > 0
        ? directMatches
        : [...MALL_PRODUCTS].sort((a, b) => a.price - b.price);

    for (const p of pool) {
      if (picked.length >= 3) break;
      if (running + p.price <= budget) {
        picked.push({
          product: p,
          quantity: 1,
          reason: `Matched from ${p.storeName} (Floor ${p.floor}) inside your ${formatINR(budget)} budget.`,
        });
        running += p.price;
      } else if (overBudgetAlternatives.length < 2) {
        overBudgetAlternatives.push({
          product: p,
          quantity: 1,
          reason: `Alternative (Exceeds ${formatINR(budget)} budget): ${p.name} at ${p.storeName} (Floor ${p.floor}).`,
        });
      }
    }

    return {
      summary:
        picked.length > 0
          ? `Selected ${picked.length} item(s) from the MALLORA catalogue totaling ${formatINR(running)}, leaving ${formatINR(budget - running)} inside your ${formatINR(budget)} budget.`
          : `No single matching item fits within ${formatINR(budget)}. Cheapest catalogue alternatives are listed separately below.`,
      items: picked,
      overBudgetAlternatives,
      routeSummary: buildFloorRoute(picked.map((i) => i.product)),
      tips: [
        'Use the Category-Wise Recommendations below to add extra items within your remaining budget.',
        'Check Exclusive Deals for stackable mall promo codes before checkout.',
      ],
    };
  }

  // Build candidate lists per slot, sorted with preferred items first and ascending by price
  const slotCandidates = matchedSlots.map((slot) => {
    const list = MALL_PRODUCTS.filter(slot.filter).sort((a, b) => {
      const aPref = slot.preferMatch ? (slot.preferMatch(a) ? 0 : 1) : 0;
      const bPref = slot.preferMatch ? (slot.preferMatch(b) ? 0 : 1) : 0;
      if (aPref !== bPref) return aPref - bPref;
      return a.price - b.price;
    });
    return { slot, list };
  });

  // Pass 1: Choose cheapest valid pick per slot strictly inside budget
  const chosenIds = new Set<string>();
  const chosenBySlot: { slot: IntentSlot; product: Product; slotList: Product[] }[] = [];
  const overBudgetAlternatives: BudgetPlanItem[] = [];
  let runningSum = 0;

  for (const sc of slotCandidates) {
    const remaining = budget - runningSum;
    // Prefer a match-priority item that fits, otherwise fall back to cheapest item in slot that fits
    const fittingCandidate =
      sc.list.find((p) => !chosenIds.has(p.id) && p.price <= remaining) ||
      [...sc.list]
        .sort((a, b) => a.price - b.price)
        .find((p) => !chosenIds.has(p.id) && p.price <= remaining);

    if (fittingCandidate) {
      chosenIds.add(fittingCandidate.id);
      runningSum += fittingCandidate.price;
      chosenBySlot.push({
        slot: sc.slot,
        product: fittingCandidate,
        slotList: sc.list,
      });
    } else {
      const altCandidate =
        sc.list.find((p) => !chosenIds.has(p.id)) || sc.list[0];
      if (altCandidate) {
        overBudgetAlternatives.push({
          product: altCandidate,
          quantity: 1,
          reason: `Alternative (Exceeds remaining ${formatINR(remaining)} budget): Needed for ${sc.slot.label} from ${altCandidate.storeName} (Floor ${altCandidate.floor}).`,
        });
      }
    }
  }

  // Pass 2: Upgrade picks gently if comfortable budget headroom remains (aim ~85% without exceeding budget)
  if (chosenBySlot.length > 0 && runningSum < budget * 0.85) {
    for (let i = 0; i < chosenBySlot.length; i++) {
      const entry = chosenBySlot[i];
      const remainingHeadroom = budget - runningSum;
      const betterOption = entry.slotList
        .filter(
          (p) =>
            !chosenIds.has(p.id) &&
            p.price > entry.product.price &&
            p.price - entry.product.price <= remainingHeadroom &&
            p.rating >= entry.product.rating
        )
        .sort((a, b) => b.rating - a.rating || b.price - a.price)[0];

      if (betterOption) {
        chosenIds.delete(entry.product.id);
        chosenIds.add(betterOption.id);
        runningSum = runningSum - entry.product.price + betterOption.price;
        chosenBySlot[i] = {
          slot: entry.slot,
          product: betterOption,
          slotList: entry.slotList,
        };
      }
    }
  }

  const items: BudgetPlanItem[] = chosenBySlot.map(({ slot, product }) => ({
    product,
    quantity: 1,
    reason: `Picked for ${slot.label} from ${product.storeName} on Floor ${product.floor} (${formatINR(product.price)}).`,
  }));

  const finalSum = items.reduce((s, i) => s + i.product.price * i.quantity, 0);

  return {
    summary:
      overBudgetAlternatives.length === 0
        ? `Matched all ${items.length} requested item(s) for ${formatINR(finalSum)}, leaving ${formatINR(budget - finalSum)} inside your ${formatINR(budget)} budget.`
        : items.length > 0
          ? `Selected ${items.length} in-budget item(s) totaling ${formatINR(finalSum)} (within ${formatINR(budget)}). ${overBudgetAlternatives.length} additional requested item(s) exceed your limit and are labelled below as alternatives.`
          : `Requested categories start above your ${formatINR(budget)} budget. View the lowest-priced alternatives below or increase your budget.`,
    items,
    overBudgetAlternatives,
    routeSummary: buildFloorRoute(items.map((i) => i.product)),
    tips: [
      'Click Find in Mall on any item to highlight its exact floor and store location.',
      'Explore Category-Wise Picks below to spend any remaining rupee balance cleanly.',
    ],
  };
}

/**
 * Returns real catalogue products grouped by category that strictly fit within remainingBudget (or budget).
 * Never returns items whose price exceeds the active budget ceiling.
 */
export function getCategoryWiseRecommendations(
  budget: number,
  remainingBudget: number,
  excludeProductIds: Set<string>,
  preferredCategories?: string[]
): CategoryRecommendationGroup[] {
  if (!Number.isFinite(budget) || budget <= 0) return [];
  const spendingCap = Math.min(budget, Math.max(0, remainingBudget));
  if (spendingCap <= 0) return [];

  const categoryPriority = [
    ...(preferredCategories ?? []),
    'Sneakers and footwear',
    "Men's fashion",
    "Women's fashion",
    'Perfumes',
    'Gifts and lifestyle',
    'Watches',
    'Beauty and skincare',
    'Electronics',
    'Jewellery',
    'Books and stationery',
    'Bags and luggage',
    'Home decor',
    'Kitchen products',
    'Sports and fitness',
    "Kids' fashion",
    'Toys and games',
  ];

  const uniqueCategories = Array.from(new Set(categoryPriority));
  const groups: CategoryRecommendationGroup[] = [];

  for (const category of uniqueCategories) {
    const matches = MALL_PRODUCTS.filter(
      (p) =>
        p.category === category &&
        !excludeProductIds.has(p.id) &&
        p.price <= spendingCap
    )
      .sort((a, b) => b.rating - a.rating || a.price - b.price)
      .slice(0, 4);

    if (matches.length > 0) {
      groups.push({ category, products: matches });
    }
    if (groups.length >= 8) break;
  }

  return groups;
}

function buildFloorRoute(products: Product[]): string {
  const seen = new Set<string>();
  const stops: { floor: number; storeName: string }[] = [];
  for (const p of products) {
    if (!seen.has(p.storeId)) {
      seen.add(p.storeId);
      stops.push({ floor: p.floor, storeName: p.storeName });
    }
  }
  return stops
    .sort((a, b) => a.floor - b.floor)
    .map((s) => `Floor ${s.floor}: ${s.storeName}`)
    .join(' → ');
}

/**
 * Smart JavaScript catalogue matcher for AI Shopping Assistant automatic fallback / offline queries.
 */
export function runSmartCatalogueAssistantMatch(query: string): {
  reply: string;
  productIds: string[];
  storeIds: string[];
  diningIds: string[];
  estimatedTotal: number;
  routeSummary: string;
} {
  const q = query.toLowerCase();
  const budgetMatch =
    q.match(/(?:under|below|less than|within|max|budget|have|for)\s*₹?\s*(\d[\d,]*)/i) ||
    q.match(/₹\s*(\d[\d,]*)/);
  const maxBudget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : null;
  const isComparison = /\b(compare|vs|versus|difference|between|top)\b/i.test(q);
  const detectedSlots = detectSlotsFromText(q);

  let picks: Product[] = [];
  let customReply = '';

  if (detectedSlots.length >= 2 && !isComparison) {
    const plan = buildSmartBudgetPlanFromCatalogue(maxBudget ?? 10000, query);
    picks = plan.items.map((i) => i.product);
    const altNote =
      plan.overBudgetAlternatives.length > 0
        ? ` Note: ${plan.overBudgetAlternatives.map((a) => `${a.product.name} (${formatINR(a.product.price)})`).join(', ')} exceeded the remaining budget and was held back.`
        : '';
    customReply =
      picks.length > 0
        ? `Here is a real MALLORA bundle within ${maxBudget ? formatINR(maxBudget) : 'your budget'}: ${picks
            .map((p) => `${p.name} (${formatINR(p.price)} · ${p.storeName}, Floor ${p.floor})`)
            .join(' + ')} — exact total ${formatINR(plan.items.reduce((s, i) => s + i.product.price, 0))}.${altNote}`
        : plan.summary;
  } else {
    const stopWords = new Set([
      'find', 'show', 'give', 'need', 'want', 'have', 'with', 'under', 'below', 'less',
      'than', 'within', 'budget', 'best', 'good', 'inside', 'mall', 'please', 'compare',
      'top', 'and', 'for', 'the', 'floor', 'from', 'plus', 'items', 'item', 'some', 'plan',
      'shopping', 'gifts', 'gift', 'birthday',
    ]);
    const keywords = q
      .replace(/[₹,?.!]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stopWords.has(w) && !/^\d+$/.test(w));

    const floorMention = q.match(/floor\s*([123])/i);
    const requestedFloor = floorMention ? Number(floorMention[1]) : null;
    const primarySlot = detectedSlots[0];

    picks = MALL_PRODUCTS.filter((p) => {
      if (maxBudget !== null && p.price > maxBudget) return false;
      if (requestedFloor && !q.includes('&') && p.floor !== requestedFloor) return false;
      if (primarySlot) {
        return primarySlot.filter(p);
      }
      if (keywords.length === 0) return true;
      const text = `${p.name} ${p.brand} ${p.category} ${p.storeName} ${p.description} ${p.specs.join(' ')}`.toLowerCase();
      return keywords.some((kw) => text.includes(kw));
    })
      .sort((a, b) => {
        if (primarySlot?.preferMatch) {
          const aPref = primarySlot.preferMatch(a) ? 0 : 1;
          const bPref = primarySlot.preferMatch(b) ? 0 : 1;
          if (aPref !== bPref) return aPref - bPref;
        }
        if (isComparison) {
          return b.price - a.price || b.rating - a.rating;
        }
        return b.rating - a.rating || a.price - b.price;
      })
      .slice(0, 6);

    if (isComparison && picks.length > 0) {
      customReply = `Comparison${maxBudget ? ` under ${formatINR(maxBudget)}` : ''}: ${picks
        .slice(0, 4)
        .map(
          (p) =>
            `${p.name} at ${p.storeName} (Floor ${p.floor}) for ${formatINR(p.price)} [${p.specs.slice(0, 2).join(', ')}]`
        )
        .join(' vs. ')}.`;
    } else if (picks.length > 0 && primarySlot) {
      customReply = `Top ${primarySlot.label} picks${maxBudget ? ` under ${formatINR(maxBudget)}` : ''}: ${picks
        .slice(0, 4)
        .map((p) => `${p.name} (${formatINR(p.price)} · ${p.storeName}, Floor ${p.floor})`)
        .join(', ')}.`;
    }
  }

  const wantsDining =
    q.includes('coffee') ||
    q.includes('cafe') ||
    q.includes('food') ||
    q.includes('dinner') ||
    q.includes('pizza') ||
    q.includes('burger') ||
    q.includes('chai') ||
    q.includes('movie') ||
    q.includes('imax') ||
    q.includes('cinema') ||
    q.includes('arcade');

  const matchedDining = wantsDining
    ? DINING_VENUES.filter((d) => {
        const text = `${d.name} ${d.type} ${d.cuisineOrExperience} ${d.description} ${d.highlights.join(' ')}`.toLowerCase();
        return q.split(/\s+/).some((kw) => kw.length >= 3 && text.includes(kw));
      }).slice(0, 3)
    : [];

  const finalDining =
    wantsDining && matchedDining.length === 0 ? DINING_VENUES.slice(0, 3) : matchedDining;

  const storeIds = Array.from(
    new Set([
      ...picks.map((p) => p.storeId),
      ...finalDining.map((d) => d.storeId),
    ])
  ).slice(0, 5);

  const estimatedTotal = picks.reduce((sum, p) => sum + p.price, 0);
  const routeSummary = buildFloorRoute(picks);
  const validStores = storeIds.filter((id) => MALL_STORES.some((s) => s.id === id));

  return {
    reply:
      customReply ||
      (picks.length > 0 || finalDining.length > 0
        ? `Matched ${picks.length} real catalogue product(s)${maxBudget ? ` within ${formatINR(maxBudget)}` : ''} totaling ${formatINR(estimatedTotal)}.`
        : 'No exact match was found for that query. Try asking for sneakers, perfumes, gifts, headphones, clothes, or Floor 3 dining.'),
    productIds: picks.map((p) => p.id),
    storeIds: validStores,
    diningIds: finalDining.map((d) => d.id),
    estimatedTotal,
    routeSummary,
  };
}
