import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  MALL_STORES,
  MALL_OFFERS,
  DINING_VENUES,
} from './src/data/mallData.ts';
import { MALL_PRODUCTS } from './src/data/productsData.ts';
import { OrderManager } from './src/server/orderManager.ts';
import { UserManager } from './src/server/userManager.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_MODEL = 'gemini-4-hydrogen';
const GEMINI_LITE_MODEL = 'gemini-3.1-flash-lite';

const CACHE_TTL_MS = 5 * 60 * 1000;
const RATE_LIMIT_COOLDOWN_MS = 20 * 1000;

interface CachedEntry {
  expiresAt: number;
  payload: Record<string, unknown>;
}

const aiResponseCache = new Map<string, CachedEntry>();
const inFlightRequests = new Map<string, Promise<Record<string, unknown>>>();
let upstreamRateLimitUntil = 0;

function getCachedPayload(key: string): Record<string, unknown> | null {
  const hit = aiResponseCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    aiResponseCache.delete(key);
    return null;
  }
  return hit.payload;
}

function setCachedPayload(key: string, payload: Record<string, unknown>) {
  if (aiResponseCache.size >= 100) {
    const oldestKey = aiResponseCache.keys().next().value;
    if (oldestKey) aiResponseCache.delete(oldestKey);
  }
  aiResponseCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, payload });
}

function getGeminiClient(): GoogleGenAI | null {
  const rawKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (
    !rawKey ||
    rawKey === 'MY_GEMINI_API_KEY' ||
    rawKey === 'YOUR_API_KEY' ||
    rawKey.length < 15
  ) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: rawKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildTargetedCatalogSummary(query: string, maxBudget?: number | null): string {
  const q = query.toLowerCase();
  const stopWords = new Set([
    'find', 'show', 'give', 'need', 'want', 'have', 'with', 'under', 'below', 'less',
    'than', 'within', 'budget', 'best', 'good', 'inside', 'mall', 'please', 'compare',
    'top', 'and', 'for', 'the', 'from', 'plus', 'items', 'item', 'some', 'buy', 'shop',
    'plan', 'shopping', 'about',
  ]);
  const keywords = q
    .replace(/[₹,?.!]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w) && !/^\d+$/.test(w));

  const scored = MALL_PRODUCTS.map((p) => {
    const hay = `${p.name} ${p.brand} ${p.category} ${p.storeName} ${p.description} ${p.specs.join(' ')}`.toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (hay.includes(kw)) score += 10;
    }
    if ((q.includes('gift') || q.includes('birthday')) && (p.giftFriendly || p.category === 'Gifts and lifestyle')) {
      score += 10;
    }
    if ((q.includes('sneaker') || q.includes('shoe') || q.includes('footwear')) && p.category === 'Sneakers and footwear') {
      score += 11;
    }
    if ((q.includes('perfume') || q.includes('fragrance') || q.includes('scent')) && p.category === 'Perfumes') {
      score += 11;
    }
    if (q.includes('watch') && p.category === 'Watches') {
      score += 11;
    }
    if ((q.includes('headphone') || q.includes('earbud') || q.includes('audio')) && p.category === 'Electronics') {
      score += /headphone|earbud|speaker|anc/i.test(p.name) ? 14 : 5;
    }
    if (
      (q.includes('cloth') || q.includes('shirt') || q.includes('dress') || q.includes('kurta') || q.includes('apparel') || q.includes('wear')) &&
      (p.category === "Men's fashion" || p.category === "Women's fashion" || p.category === "Kids' fashion")
    ) {
      score += 11;
    }
    if (maxBudget && p.price <= maxBudget) {
      score += 4;
    } else if (maxBudget && p.price > maxBudget * 1.15) {
      score -= 8;
    }
    if (p.trending || p.bestseller) score += 1;
    return { p, score };
  });

  const topMatched = [...scored]
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    .slice(0, 22)
    .map((x) => x.p);

  const selectedIds = new Set(topMatched.map((p) => p.id));
  const valuePicks = [...MALL_PRODUCTS]
    .filter((p) => !selectedIds.has(p.id) && (!maxBudget || p.price <= maxBudget))
    .sort((a, b) => a.price - b.price)
    .slice(0, 8);

  const candidateProducts = [...topMatched, ...valuePicks];
  const candidateStoreIds = new Set(candidateProducts.map((p) => p.storeId));

  const storesText = MALL_STORES.filter(
    (s) => candidateStoreIds.has(s.id) || s.floor === 3
  )
    .slice(0, 20)
    .map((s) => `${s.id}|${s.name}|F${s.floor}|${s.sector}`)
    .join('\n');

  const productsText = candidateProducts
    .map(
      (p) =>
        `${p.id}|${p.name}|${p.brand}|₹${p.price}|${p.storeId}|F${p.floor}|${p.category}`
    )
    .join('\n');

  const diningText = DINING_VENUES.map(
    (d) => `${d.id}|${d.name}|F${d.floor}|${d.type}|₹${d.priceForTwo}/2`
  ).join('\n');

  return `MALLORA CATALOGUE SUBSET (${candidateProducts.length} PRODUCTS OF ${MALL_PRODUCTS.length}):
STORES (id|name|floor|sector):
${storesText}

PRODUCTS (id|name|brand|price|storeId|floor|category):
${productsText}

DINING (id|name|floor|type|priceForTwo):
${diningText}`;
}

function extractJsonText(rawText: string | undefined): string {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) return '{}';
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function isTransientGeminiError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes('503') ||
    raw.includes('500') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('DEADLINE_EXCEEDED') ||
    raw.includes('ECONNRESET') ||
    raw.includes('fetch failed')
  );
}

async function runWithRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  try {
    return await fn();
  } catch (err: unknown) {
    if (retries > 0 && isTransientGeminiError(err)) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return runWithRetry(fn, retries - 1);
    }
    throw err;
  }
}

async function generateMalloraContent(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    systemInstruction: string;
    responseSchema: Record<string, unknown>;
  }
) {
  try {
    return await runWithRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: params.contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
        config: {
          systemInstruction: params.systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      })
    );
  } catch (primaryErr: unknown) {
    const raw = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
    // Only fall back to lite model on model-availability errors (404/503), never on 429 rate-limit or 403 auth
    if (raw.includes('NOT_FOUND') || raw.includes('404') || raw.includes('503') || raw.includes('UNAVAILABLE')) {
      return await ai.models.generateContent({
        model: GEMINI_LITE_MODEL,
        contents: params.contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      });
    }
    throw primaryErr;
  }
}

function parseGeminiError(err: unknown): {
  status: number;
  code: string;
  message: string;
  retryAfterSeconds?: number;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const safeReason = raw.replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]').slice(0, 240);
  console.error('Gemini API error:', safeReason);

  if (
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') ||
    raw.includes('401') ||
    raw.includes('403')
  ) {
    return {
      status: 403,
      code: 'AUTH_ERROR',
      message: 'AI Concierge permissions are temporarily unavailable. Showing verified MALLORA catalogue picks instead.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    upstreamRateLimitUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
    return {
      status: 429,
      code: 'RATE_LIMIT',
      retryAfterSeconds: Math.ceil(RATE_LIMIT_COOLDOWN_MS / 1000),
      message: 'AI Concierge is experiencing high demand right now. Showing instant MALLORA catalogue recommendations while you wait.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 502,
      code: 'MODEL_NOT_FOUND',
      message: 'AI Concierge is refreshing its model connection. Showing instant MALLORA catalogue matches below.',
    };
  }
  if (err instanceof SyntaxError || raw.includes('JSON')) {
    return {
      status: 502,
      code: 'INVALID_AI_RESPONSE',
      message: 'AI Concierge response was incomplete. Showing instant MALLORA catalogue matches instead.',
    };
  }
  return {
    status: 502,
    code: 'AI_SERVICE_ERROR',
    message: 'AI Concierge could not connect right now. Showing instant MALLORA catalogue matches instead.',
  };
}

function buildRouteFromProductIds(productIds: string[], storeIds: string[]): string {
  const stops: { floor: number; name: string }[] = [];
  const seen = new Set<string>();

  for (const pid of productIds) {
    const p = MALL_PRODUCTS.find((item) => item.id === pid);
    if (p && !seen.has(p.storeId)) {
      seen.add(p.storeId);
      stops.push({ floor: p.floor, name: p.storeName });
    }
  }
  for (const sid of storeIds) {
    const s = MALL_STORES.find((item) => item.id === sid);
    if (s && !seen.has(s.id)) {
      seen.add(s.id);
      stops.push({ floor: s.floor, name: s.name });
    }
  }

  return stops
    .sort((a, b) => a.floor - b.floor)
    .map((s) => `Floor ${s.floor}: ${s.name}`)
    .join(' → ');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getGeminiClient()),
      brand: 'MALLORA',
      storesCount: MALL_STORES.length,
      productsCount: MALL_PRODUCTS.length,
      cooldownSeconds: Math.max(0, Math.ceil((upstreamRateLimitUntil - Date.now()) / 1000)),
    });
  });

  // 1. Conversational AI Shopping Assistant
  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI Concierge key is not configured. Showing instant MALLORA catalogue recommendations.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

    if (!message || message.length > 1000) {
      res.status(400).json({ error: 'Please enter a valid shopping question (1–1000 characters).' });
      return;
    }

    const cacheKey = `assistant:${message.toLowerCase()}:${history.length === 0 ? 'fresh' : history.map((h: { text?: string }) => String(h.text ?? '').slice(0, 60)).join('|')}`;
    const cached = getCachedPayload(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const remainingCooldown = Math.ceil((upstreamRateLimitUntil - Date.now()) / 1000);
    if (remainingCooldown > 0) {
      res.status(429).json({
        error: `AI Concierge is cooling down for ${remainingCooldown}s to protect rate limits. Instant catalogue picks are shown below.`,
        code: 'RATE_LIMIT',
        retryAfterSeconds: remainingCooldown,
      });
      return;
    }

    const historyContext = history
      .map((h: { role?: string; text?: string }) => `${h.role === 'user' ? 'Shopper' : 'MALLORA AI'}: ${String(h.text ?? '').slice(0, 260)}`)
      .join('\n');

    const budgetHint = message.match(/₹\s*(\d[\d,]*)/)?.[1];
    const parsedHint = budgetHint ? Number(budgetHint.replace(/,/g, '')) : null;
    const catalog = buildTargetedCatalogSummary(message, parsedHint);

    try {
      const existingFlight = inFlightRequests.get(cacheKey);
      const task =
        existingFlight ||
        (async () => {
          const response = await generateMalloraContent(ai, {
            contents: `${historyContext ? `Recent conversation:\n${historyContext}\n\n` : ''}Shopper request: "${message}"\n\n${catalog}`,
            systemInstruction: `You are MALLORA AI, the intelligent shopping concierge for MALLORA ("Your Entire Mall. One Intelligent Destination.").
Handle single-item, comparison, and multi-item requests such as:
- "Find birthday gifts under ₹1,500"
- "Compare wireless headphones under ₹18,000"
- "I have ₹4,000. I want sneakers, perfume and a gift."
- "Plan shopping for ₹10,000 with clothes and footwear."
Rules:
- Use ONLY exact product IDs, store IDs, and dining IDs from the provided MALLORA catalogue. Never invent products or prices.
- Respect budget constraints! When a total budget is specified for multiple items, pick a combination whose combined ₹ sum stays <= the budget.
- When comparing items, contrast specs, features, and prices clearly, naming store names and floor numbers (Floor 1, Floor 2, Floor 3).
- Provide a floor-ordered route in routeSummary (e.g. "Floor 1: Titan -> Floor 2: Nike -> Floor 3: Sephora").
- Return up to 8 productIds, up to 5 storeIds, up to 3 diningIds, and 3 followUpSuggestions.`,
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                storeIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                diningIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                routeSummary: { type: Type.STRING },
                followUpSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['reply', 'productIds', 'storeIds', 'diningIds', 'routeSummary', 'followUpSuggestions'],
            },
          });

          if (!response.text || !response.text.trim()) {
            throw new Error('EMPTY_AI_RESPONSE');
          }

          const rawJson = extractJsonText(response.text);
          const parsed = JSON.parse(rawJson);
          const validProductIds = new Set(MALL_PRODUCTS.map((p) => p.id));
          const validStoreIds = new Set(MALL_STORES.map((s) => s.id));
          const validDiningIds = new Set(DINING_VENUES.map((d) => d.id));

          const safeProductIds: string[] = Array.isArray(parsed.productIds)
            ? Array.from(new Set<string>((parsed.productIds as unknown[]).filter((id): id is string => typeof id === 'string' && validProductIds.has(id)))).slice(0, 8)
            : [];

          const safeStoreIds: string[] = Array.isArray(parsed.storeIds)
            ? Array.from(new Set<string>((parsed.storeIds as unknown[]).filter((id): id is string => typeof id === 'string' && validStoreIds.has(id)))).slice(0, 5)
            : [];

          const safeDiningIds: string[] = Array.isArray(parsed.diningIds)
            ? Array.from(new Set<string>((parsed.diningIds as unknown[]).filter((id): id is string => typeof id === 'string' && validDiningIds.has(id)))).slice(0, 3)
            : [];

          const computedTotal = safeProductIds.reduce((sum, id) => {
            const prod = MALL_PRODUCTS.find((p) => p.id === id);
            return sum + (prod ? prod.price : 0);
          }, 0);

          const computedRoute =
            typeof parsed.routeSummary === 'string' && parsed.routeSummary.trim()
              ? parsed.routeSummary.trim()
              : buildRouteFromProductIds(safeProductIds, safeStoreIds);

          const payload: Record<string, unknown> = {
            reply:
              typeof parsed.reply === 'string' && parsed.reply.trim()
                ? parsed.reply.trim()
                : safeProductIds.length > 0
                  ? 'Here are the closest matches from the MALLORA catalogue.'
                  : 'Here are the relevant options from the MALLORA catalogue.',
            productIds: safeProductIds,
            storeIds: safeStoreIds,
            diningIds: safeDiningIds,
            estimatedTotal: computedTotal,
            routeSummary: computedRoute,
            followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
              ? parsed.followUpSuggestions.filter((s: unknown): s is string => typeof s === 'string' && Boolean(s.trim())).slice(0, 3)
              : [],
          };
          setCachedPayload(cacheKey, payload);
          return payload;
        })();

      if (!existingFlight) {
        inFlightRequests.set(cacheKey, task);
      }

      const payload = await task;
      res.json(payload);
    } catch (err) {
      const parsedErr = parseGeminiError(err);
      res.status(parsedErr.status).json({
        error: parsedErr.message,
        code: parsedErr.code,
        retryAfterSeconds: parsedErr.retryAfterSeconds,
      });
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  });

  // 2. Multimodal Visual AI Search
  app.post('/api/ai/visual-search', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI key is not configured in Settings > Secrets.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'image/jpeg';
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 200) : '';

    if (!imageBase64 || !mimeType.startsWith('image/')) {
      res.status(400).json({ error: 'Please upload a valid PNG, JPG, or WEBP product photo.' });
      return;
    }

    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const catalog = buildTargetedCatalogSummary(
      note || 'dress shirt sneakers watch handbag headphones perfume skincare jewellery toy book luggage coffee mug',
      null
    );

    try {
      const response = await generateMalloraContent(ai, {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: `Analyze this uploaded product photo${note ? ` (shopper note: "${note}")` : ''} and find the closest visual or category matches in MALLORA.\n\n${catalog}`,
            },
          ],
        },
        systemInstruction: `You are MALLORA's Visual AI Search engine.
Identify the object, style, material, and color palette in the uploaded image, then select up to 6 closest matching product IDs from the provided MALLORA demo catalog.
Always choose valid IDs from the catalog.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedItem: { type: Type.STRING },
            styleSummary: { type: Type.STRING },
            matchReason: { type: Type.STRING },
            productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['detectedItem', 'styleSummary', 'matchReason', 'productIds'],
        },
      });

      const parsed = JSON.parse(extractJsonText(response.text));
      const validProductIds = new Set(MALL_PRODUCTS.map((p) => p.id));

      res.json({
        detectedItem: parsed.detectedItem || 'Uploaded Product',
        styleSummary: parsed.styleSummary || 'Matched by category and visual aesthetics',
        matchReason: parsed.matchReason || 'Selected closest matching styles from the MALLORA demo catalogue.',
        productIds: Array.isArray(parsed.productIds)
          ? parsed.productIds.filter((id: string) => validProductIds.has(id)).slice(0, 6)
          : [],
      });
    } catch (err) {
      const parsedErr = parseGeminiError(err);
      res.status(parsedErr.status).json({ error: parsedErr.message, code: parsedErr.code });
    }
  });

  // 3. Smart Budget Planner (Gemini Intent -> Real Catalogue Products -> Strict In-Budget JS Partitioning)
  app.post('/api/ai/budget-plan', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI Planner is using local smart budget matching.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    const rawBudget = Number(req.body?.budget);
    if (!Number.isFinite(rawBudget) || rawBudget < 200 || rawBudget > 500000) {
      res.status(400).json({
        error: 'Please enter a valid rupee budget between ₹200 and ₹5,00,000.',
        code: 'INVALID_BUDGET',
      });
      return;
    }

    const budget = Math.round(rawBudget);
    const requirements =
      typeof req.body?.requirements === 'string' && req.body.requirements.trim()
        ? req.body.requirements.trim().slice(0, 600)
        : '';

    if (!requirements) {
      res.status(400).json({
        error: 'Please describe what you would like to buy (for example: "I want sneakers, perfume and a gift").',
        code: 'INVALID_REQUIREMENTS',
      });
      return;
    }

    const cacheKey = `budget:${budget}:${requirements.toLowerCase()}`;
    const cached = getCachedPayload(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const remainingCooldown = Math.ceil((upstreamRateLimitUntil - Date.now()) / 1000);
    if (remainingCooldown > 0) {
      res.status(429).json({
        error: `AI Planner is cooling down for ${remainingCooldown}s to protect rate limits. Instant catalogue plan applied below.`,
        code: 'RATE_LIMIT',
        retryAfterSeconds: remainingCooldown,
      });
      return;
    }

    const catalog = buildTargetedCatalogSummary(requirements, budget);

    try {
      const existingFlight = inFlightRequests.get(cacheKey);
      const task =
        existingFlight ||
        (async () => {
          const response = await generateMalloraContent(ai, {
            contents: `Shopper request: "${requirements}"
Total budget limit: ₹${budget}

Select the best real products from the MALLORA catalogue whose combined price stays strictly at or below ₹${budget}.

${catalog}`,
            systemInstruction: `You are MALLORA's Smart Shopping Budget Planner.
Your job is to interpret natural-language shopping lists (such as "I have ₹4,000. I want sneakers, perfume and a gift." or "Plan shopping for ₹10,000 with clothes and footwear.") and recommend real products from the MALLORA catalogue.
Rules:
1. Choose ONLY exact product IDs from PRODUCTS. Never invent products or prices.
2. NEVER pick products whose combined price exceeds ₹${budget}. Prioritize fitting all requested items cleanly inside ₹${budget}.
3. For each product, explain briefly in "reason" why it fits the request, naming its store and floor.
4. Also list up to 2 backup/stretch alternative product IDs in "backupProductIds".`,
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      productId: { type: Type.STRING },
                      requirementMatch: { type: Type.STRING },
                      reason: { type: Type.STRING },
                    },
                    required: ['productId', 'requirementMatch', 'reason'],
                  },
                },
                backupProductIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                tips: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['summary', 'recommendations', 'backupProductIds', 'tips'],
            },
          });

          if (!response.text || !response.text.trim()) {
            throw new Error('EMPTY_AI_RESPONSE');
          }

          const parsed = JSON.parse(extractJsonText(response.text));
          const productMap = new Map(MALL_PRODUCTS.map((p) => [p.id, p]));
          const seenIds = new Set<string>();

          const inBudgetRecommendations: {
            productId: string;
            requirementMatch: string;
            reason: string;
          }[] = [];
          const overBudgetAlternatives: {
            productId: string;
            requirementMatch: string;
            reason: string;
          }[] = [];

          let runningTotal = 0;

          if (Array.isArray(parsed.recommendations)) {
            for (const rec of parsed.recommendations) {
              const pid = typeof rec?.productId === 'string' ? rec.productId.trim() : '';
              const prod = pid ? productMap.get(pid) : undefined;
              if (prod && !seenIds.has(pid)) {
                seenIds.add(pid);
                const itemPayload = {
                  productId: pid,
                  requirementMatch:
                    typeof rec.requirementMatch === 'string' && rec.requirementMatch.trim()
                      ? rec.requirementMatch.trim()
                      : prod.category,
                  reason:
                    typeof rec.reason === 'string' && rec.reason.trim()
                      ? rec.reason.trim()
                      : `Available at ${prod.storeName} on Floor ${prod.floor}.`,
                };
                if (runningTotal + prod.price <= budget) {
                  inBudgetRecommendations.push(itemPayload);
                  runningTotal += prod.price;
                } else {
                  overBudgetAlternatives.push({
                    ...itemPayload,
                    reason: `Alternative (Exceeds ₹${budget.toLocaleString('en-IN')} limit): ${itemPayload.reason}`,
                  });
                }
              }
            }
          }

          const backupProductIds = Array.isArray(parsed.backupProductIds)
            ? Array.from(
                new Set<string>(
                  (parsed.backupProductIds as unknown[]).filter(
                    (id): id is string => typeof id === 'string' && productMap.has(id) && !seenIds.has(id)
                  )
                )
              ).slice(0, 4)
            : [];

          const payload: Record<string, unknown> = {
            summary:
              typeof parsed.summary === 'string' && parsed.summary.trim()
                ? parsed.summary.trim()
                : `Selected ${inBudgetRecommendations.length} in-budget catalogue items totaling ₹${runningTotal.toLocaleString('en-IN')}.`,
            recommendations: inBudgetRecommendations,
            overBudgetAlternatives,
            backupProductIds,
            computedTotal: runningTotal,
            remainingBudget: budget - runningTotal,
            routeSummary: buildRouteFromProductIds(
              inBudgetRecommendations.map((r) => r.productId),
              []
            ),
            tips: Array.isArray(parsed.tips)
              ? parsed.tips.filter((t: unknown): t is string => typeof t === 'string' && Boolean(t.trim())).slice(0, 4)
              : [],
          };

          setCachedPayload(cacheKey, payload);
          return payload;
        })();

      if (!existingFlight) {
        inFlightRequests.set(cacheKey, task);
      }

      const payload = await task;
      res.json(payload);
    } catch (err) {
      const parsedErr = parseGeminiError(err);
      res.status(parsedErr.status).json({
        error: parsedErr.message,
        code: parsedErr.code,
        retryAfterSeconds: parsedErr.retryAfterSeconds,
      });
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  });

  // 4. AI Shopping Itinerary (preserved + JS price validation)
  app.post('/api/ai/itinerary', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI key is not configured in Settings > Secrets.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    const budget = Number(req.body?.budget) || 5000;
    const durationMinutes = Number(req.body?.durationMinutes) || 120;
    const startFloor = Number(req.body?.startFloor) || 1;
    const requirements =
      typeof req.body?.requirements === 'string' && req.body.requirements.trim()
        ? req.body.requirements.trim().slice(0, 600)
        : 'Gifts, fashion browse, and specialty coffee break';

    const catalog = buildTargetedCatalogSummary(requirements, budget);

    try {
      const response = await generateMalloraContent(ai, {
        contents: `Create a floor-ordered shopping and dining itinerary inside MALLORA.
Shopper constraints:
- Total Budget: ₹${budget}
- Available Time: ${durationMinutes} minutes
- Starting Floor: Floor ${startFloor}
- Requirements: "${requirements}"

${catalog}`,
        systemInstruction: `You are MALLORA's Smart Budget & Itinerary Planner (3 floors, 42 stores).
Build a realistic, chronological, floor-optimized stop-by-stop plan using ONLY real store IDs and product IDs from the directory.
- Keep combined product + dining prices <= ₹${budget} when feasible.
- Sequence stops cleanly across floors starting on Floor ${startFloor}.
- Fit stop durations within ${durationMinutes} minutes.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            stops: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  order: { type: Type.INTEGER },
                  timeSlot: { type: Type.STRING },
                  durationMins: { type: Type.INTEGER },
                  storeId: { type: Type.STRING },
                  floor: { type: Type.INTEGER },
                  action: { type: Type.STRING },
                  productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['order', 'timeSlot', 'durationMins', 'storeId', 'floor', 'action', 'productIds'],
              },
            },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['title', 'summary', 'stops', 'tips'],
        },
      });

      const parsed = JSON.parse(extractJsonText(response.text));
      const validStoreIds = new Set(MALL_STORES.map((s) => s.id));
      const productMap = new Map(MALL_PRODUCTS.map((p) => [p.id, p]));

      const safeStops = Array.isArray(parsed.stops)
        ? parsed.stops
            .filter((st: { storeId?: string }) => st.storeId && validStoreIds.has(st.storeId))
            .map((st: {
              order?: number;
              timeSlot?: string;
              durationMins?: number;
              storeId: string;
              floor?: number;
              action?: string;
              productIds?: string[];
            }, idx: number) => {
              const validPids = Array.isArray(st.productIds)
                ? st.productIds.filter((pid) => productMap.has(pid))
                : [];
              const stopSpend = validPids.reduce(
                (sum, pid) => sum + (productMap.get(pid)?.price ?? 0),
                0
              );
              return {
                order: st.order || idx + 1,
                timeSlot: st.timeSlot || `Stop ${idx + 1}`,
                durationMins: Number(st.durationMins) || 25,
                storeId: st.storeId,
                floor: MALL_STORES.find((s) => s.id === st.storeId)?.floor ?? (Number(st.floor) || 1),
                action: st.action || 'Explore curated picks and active demo offers.',
                estimatedSpend: stopSpend,
                productIds: validPids,
              };
            })
        : [];

      res.json({
        title: parsed.title || 'Custom MALLORA Shopping Plan',
        summary: parsed.summary || 'Optimized floor-by-floor route tailored to your budget and schedule.',
        totalEstimatedSpend: safeStops.reduce((acc: number, s: { estimatedSpend: number }) => acc + s.estimatedSpend, 0),
        stops: safeStops,
        tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 4) : [],
      });
    } catch (err) {
      const { status, code, message: errMsg } = parseGeminiError(err);
      res.status(status).json({ error: errMsg, code });
    }
  });

  // -------------------------------------------------------------------------
  // 5. E-Commerce Orders, Checkout, Multi-Store Fulfilment & Store Admin Portal
  // -------------------------------------------------------------------------

  // Gateway status check (Razorpay vs In-Store Counter)
  app.get('/api/checkout/gateway-status', (_req: Request, res: Response) => {
    const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const isConfigured = Boolean(
      keyId &&
      keySecret &&
      keyId !== 'YOUR_KEY_ID' &&
      keyId !== 'MY_RAZORPAY_KEY' &&
      keyId.length > 5
    );

    res.json({
      configured: isConfigured,
      provider: 'RAZORPAY',
      keyIdAvailable: Boolean(keyId && keyId !== 'YOUR_KEY_ID'),
      keyId: isConfigured ? keyId : null,
      inStorePaymentSupported: true,
      message: isConfigured
        ? 'Razorpay Payment Gateway is configured for verified online transactions.'
        : 'Razorpay Gateway keys are not configured in environment. In-Store Pay at Pickup Counter is enabled.',
    });
  });

  // Create new order with server-side price and inventory validation
  app.post('/api/orders', (req: Request, res: Response) => {
    const {
      customer,
      fulfilmentType,
      paymentMethod,
      paymentStatus,
      items,
      couponCode,
      gatewayPaymentId,
    } = req.body || {};

    const result = OrderManager.createOrder({
      customer,
      fulfilmentType: fulfilmentType || 'STORE_PICKUP',
      paymentMethod: paymentMethod || 'PAY_AT_COUNTER',
      paymentStatus,
      items: Array.isArray(items) ? items : [],
      couponCode,
      gatewayPaymentId,
    });

    if (!result.success) {
      res.status(400).json({ error: result.error || 'Failed to create order' });
      return;
    }

    res.status(201).json(result.order);
  });

  // List customer orders
  app.get('/api/orders', (req: Request, res: Response) => {
    const query = typeof req.query.q === 'string' ? req.query.q : undefined;
    const orders = OrderManager.getOrdersForCustomer(query);
    res.json({ orders });
  });

  // Get order by ID
  app.get('/api/orders/:id', (req: Request, res: Response) => {
    const order = OrderManager.getOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json(order);
  });

  // Cancel order (if eligible before pickup readiness/handoff)
  app.post('/api/orders/:id/cancel', (req: Request, res: Response) => {
    const reason = typeof req.body?.reason === 'string' ? req.body.reason : undefined;
    const result = OrderManager.cancelOrder(req.params.id, reason);
    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }
    const updated = OrderManager.getOrderById(req.params.id);
    res.json({ success: true, order: updated });
  });

  // Store Portal: List stores with active order counts
  app.get('/api/store-portal/stores', (_req: Request, res: Response) => {
    const allOrders = OrderManager.getAllOrders();
    const storeStats = MALL_STORES.map((s) => {
      let pendingCount = 0;
      let readyCount = 0;
      let totalAssigned = 0;

      for (const ord of allOrders) {
        const sub = ord.storeOrders.find((subOrd) => subOrd.storeId === s.id);
        if (sub) {
          totalAssigned++;
          if (sub.status === 'PENDING_ACCEPTANCE' || sub.status === 'PROCESSING') {
            pendingCount++;
          } else if (sub.status === 'READY_FOR_PICKUP') {
            readyCount++;
          }
        }
      }

      return {
        id: s.id,
        name: s.name,
        floor: s.floor,
        unit: s.unit,
        wing: s.wing,
        sector: s.sector,
        pendingCount,
        readyCount,
        totalAssigned,
      };
    });

    res.json({ stores: storeStats });
  });

  // Store Portal: Get sub-orders assigned to a specific store
  app.get('/api/store-portal/orders', (req: Request, res: Response) => {
    const storeId = typeof req.query.storeId === 'string' ? req.query.storeId : '';
    if (!storeId) {
      res.status(400).json({ error: 'storeId query parameter is required' });
      return;
    }
    const data = OrderManager.getStoreOrders(storeId);
    res.json(data);
  });

  // Store Portal: Accept order
  app.post('/api/store-portal/orders/:orderId/accept', (req: Request, res: Response) => {
    const { storeId, staffName } = req.body || {};
    if (!storeId) {
      res.status(400).json({ error: 'storeId is required' });
      return;
    }
    const result = OrderManager.acceptStoreSubOrder(req.params.orderId, storeId, staffName);
    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ success: true, order: OrderManager.getOrderById(req.params.orderId) });
  });

  // Store Portal: Mark sub-order ready for pickup
  app.post('/api/store-portal/orders/:orderId/ready', (req: Request, res: Response) => {
    const { storeId, staffName } = req.body || {};
    if (!storeId) {
      res.status(400).json({ error: 'storeId is required' });
      return;
    }
    const result = OrderManager.markStoreSubOrderReady(req.params.orderId, storeId, staffName);
    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ success: true, order: OrderManager.getOrderById(req.params.orderId) });
  });

  // Store Portal: Verify pickup code and mark order collected
  app.post('/api/store-portal/orders/:orderId/verify-pickup', (req: Request, res: Response) => {
    const { storeId, pickupCode, staffName } = req.body || {};
    if (!storeId || !pickupCode) {
      res.status(400).json({ error: 'storeId and pickupCode are required' });
      return;
    }
    const result = OrderManager.verifyAndCollectPickup(
      req.params.orderId,
      storeId,
      pickupCode,
      staffName
    );
    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({
      success: true,
      collectedSubOrder: result.collectedSubOrder,
      order: OrderManager.getOrderById(req.params.orderId),
    });
  });

  // Store Portal: Get inventory for a store
  app.get('/api/store-portal/inventory/:storeId', (req: Request, res: Response) => {
    const inventory = OrderManager.getStoreInventory(req.params.storeId);
    res.json({ storeId: req.params.storeId, inventory });
  });

  // Store Portal: Update inventory status
  app.put('/api/store-portal/inventory/:storeId', (req: Request, res: Response) => {
    const { productId, status, stockQuantity } = req.body || {};
    if (!productId || !status) {
      res.status(400).json({ error: 'productId and status are required' });
      return;
    }
    const result = OrderManager.updateStoreInventory(
      req.params.storeId,
      productId,
      status,
      Number(stockQuantity) || 0
    );
    res.json(result);
  });

  // Notifications API
  app.get('/api/notifications', (_req: Request, res: Response) => {
    const notifications = OrderManager.getNotifications();
    res.json({ notifications, unreadCount: notifications.filter((n) => !n.read).length });
  });

  app.put('/api/notifications/:id/read', (req: Request, res: Response) => {
    const result = OrderManager.markNotificationRead(req.params.id);
    res.json(result);
  });

  app.put('/api/notifications/read-all', (_req: Request, res: Response) => {
    const result = OrderManager.markAllNotificationsRead();
    res.json(result);
  });

  // --- AUTHENTICATION & RBAC API ---
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password, role, storeId, phone } = req.body || {};
    if (!name || !email || !password || !role) {
      res.status(400).json({ error: 'Name, email, password, and role are required.' });
      return;
    }
    const result = UserManager.register(name, email, password, role, storeId, phone);
    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const result = UserManager.login(email, password);
    if (!result.success) {
      res.status(401).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
    const user = UserManager.verifyToken(token);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized or invalid session token.' });
      return;
    }
    res.json({ user });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
    UserManager.logout(token);
    res.json({ success: true });
  });

  app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
    const { email } = req.body || {};
    if (!email) {
      res.status(400).json({ error: 'Email is required.' });
      return;
    }
    const result = UserManager.createPasswordResetToken(email);
    res.json(result);
  });

  app.post('/api/auth/reset-password', (req: Request, res: Response) => {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword) {
      res.status(400).json({ error: 'Reset token and new password are required.' });
      return;
    }
    const result = UserManager.resetPassword(token, newPassword);
    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.get('/api/admin/users', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
    const user = UserManager.verifyToken(token);
    if (!user || user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden: Admin access required.' });
      return;
    }
    res.json({ users: UserManager.getAllUsers() });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MALLORA server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
