import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MALL_STORES, MALL_OFFERS, FloorNumber } from '../data/mallData';
import { MALL_PRODUCTS } from '../data/productsData';
import {
  Order,
  StoreSubOrder,
  OrderItem,
  CustomerNotification,
  StoreInventoryStatus,
  OrderOverallStatus,
  StoreSubOrderStatus,
  CustomerInfo,
  FulfilmentType,
  PaymentMethod,
  PaymentStatus,
} from '../types/orderTypes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'mallora_orders_db.json');

interface DatabaseSchema {
  orders: Order[];
  notifications: CustomerNotification[];
  inventoryOverrides: Record<string, StoreInventoryStatus>; // key: `${storeId}:${productId}`
}

let dbCache: DatabaseSchema | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getInitialDemoOrders(): DatabaseSchema {
  const now = new Date();
  const dateStr1 = new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString();
  const dateStr2 = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();

  // Demo Order 1: Completed multi-store order from 2 days ago
  const order1: Order = {
    id: 'MLR-ORD-2026-4821',
    createdAt: dateStr1,
    updatedAt: dateStr1,
    customer: {
      name: 'Aditi Sharma',
      phone: '9876543210',
      email: 'aditi.sharma@example.com',
      address: {
        street: 'Flat 402, Green Glen Layout',
        area: 'Bellandur',
        city: 'Bengaluru',
        pincode: '560103',
      },
    },
    fulfilmentType: 'STORE_PICKUP',
    paymentMethod: 'ONLINE_GATEWAY',
    paymentStatus: 'PAID',
    subtotal: 3440,
    discount: 0,
    totalAmount: 3440,
    overallStatus: 'COMPLETED',
    gatewayPaymentId: 'pay_demo_rzp_4821_verified',
    statusHistory: [
      {
        status: 'ORDER_PLACED',
        timestamp: dateStr1,
        note: 'Order placed by customer via MALLORA Online Gateway',
        actor: 'Customer',
      },
      {
        status: 'PAYMENT_CONFIRMED',
        timestamp: dateStr1,
        note: 'Payment verified via gateway',
        actor: 'Payment Gateway',
      },
      {
        status: 'COMPLETED',
        timestamp: dateStr1,
        note: 'All store packages collected by customer',
        actor: 'Store Staff',
      },
    ],
    storeOrders: [
      {
        storeId: 'shoppers-stop',
        storeName: 'Shoppers Stop',
        floor: 1,
        unit: 'Unit 101',
        wing: 'North Promenade',
        pickupCode: 'PK-SS-4821',
        status: 'COLLECTED',
        subtotal: 950,
        pickupInstructions: 'Proceed to Ground Floor / Floor 1 Customer Desk near Central Atrium.',
        acceptedAt: dateStr1,
        readyAt: dateStr1,
        collectedAt: dateStr1,
        verifiedByStaff: 'Rohan K (Staff #102)',
        statusHistory: [
          { status: 'PENDING_ACCEPTANCE', timestamp: dateStr1, note: 'Order assigned to Shoppers Stop', actor: 'System' },
          { status: 'PROCESSING', timestamp: dateStr1, note: 'Staff verified items in stock', actor: 'Rohan K' },
          { status: 'READY_FOR_PICKUP', timestamp: dateStr1, note: 'Bagged at Store Counter #2', actor: 'Rohan K' },
          { status: 'COLLECTED', timestamp: dateStr1, note: 'Verified pickup code PK-SS-4821', actor: 'Rohan K' },
        ],
        items: [
          {
            productId: 'gl-01',
            name: 'Shoppers Stop Cacao Royale Truffle Box (16 pcs)',
            brand: 'Shoppers Stop',
            category: 'Gifts and lifestyle',
            variant: '16 Truffles',
            price: 950,
            originalPrice: 1250,
            quantity: 1,
            image: '/images/products/gl-01.webp',
            artworkType: 'chocolate',
            storeId: 'shoppers-stop',
            storeName: 'Shoppers Stop',
            floor: 1,
            storeLocation: 'Floor 1 · North Promenade',
          },
        ],
      },
      {
        storeId: 'croma',
        storeName: 'Croma',
        floor: 2,
        unit: 'Unit 201',
        wing: 'West Wing',
        pickupCode: 'PK-CR-4821',
        status: 'COLLECTED',
        subtotal: 2490,
        pickupInstructions: 'Visit Floor 2 Tech Express Pickup Counter beside Escalators.',
        acceptedAt: dateStr1,
        readyAt: dateStr1,
        collectedAt: dateStr1,
        verifiedByStaff: 'Pooja M (Staff #205)',
        statusHistory: [
          { status: 'PENDING_ACCEPTANCE', timestamp: dateStr1, note: 'Order assigned to Croma', actor: 'System' },
          { status: 'PROCESSING', timestamp: dateStr1, note: 'Item picked from Tech Aisle 4', actor: 'Pooja M' },
          { status: 'READY_FOR_PICKUP', timestamp: dateStr1, note: 'Ready at Croma Express Counter', actor: 'Pooja M' },
          { status: 'COLLECTED', timestamp: dateStr1, note: 'Verified pickup code PK-CR-4821', actor: 'Pooja M' },
        ],
        items: [
          {
            productId: 'el-09',
            name: 'Reliance Digital Ergonomic Vertical Wireless Mouse',
            brand: 'Reliance Digital',
            category: 'Electronics',
            variant: 'Matte Slate',
            price: 2490,
            originalPrice: 3290,
            quantity: 1,
            image: '/images/products/el-09.webp',
            artworkType: 'keyboard',
            storeId: 'croma',
            storeName: 'Croma',
            floor: 2,
            storeLocation: 'Floor 2 · West Wing',
          },
        ],
      },
    ],
  };

  // Demo Order 2: Active ready-for-pickup multi-store order
  const order2: Order = {
    id: 'MLR-ORD-2026-7914',
    createdAt: dateStr2,
    updatedAt: dateStr2,
    customer: {
      name: 'Bhanupriya Prakash',
      phone: '9845012345',
      email: 'bbhanupriyaprakash@gmail.com',
    },
    fulfilmentType: 'STORE_PICKUP',
    paymentMethod: 'PAY_AT_COUNTER',
    paymentStatus: 'PAY_AT_COUNTER',
    subtotal: 4189,
    discount: 500,
    couponCode: 'TITAN10',
    totalAmount: 3689,
    overallStatus: 'READY_FOR_PICKUP',
    statusHistory: [
      {
        status: 'ORDER_PLACED',
        timestamp: dateStr2,
        note: 'Order reserved for In-Mall Store Pickup (Pay at Counter)',
        actor: 'Customer',
      },
      {
        status: 'STORE_PROCESSING',
        timestamp: dateStr2,
        note: 'Stores confirmed product availability',
        actor: 'Store Staff',
      },
      {
        status: 'READY_FOR_PICKUP',
        timestamp: dateStr2,
        note: 'Packages prepared at store collection counters',
        actor: 'System',
      },
    ],
    storeOrders: [
      {
        storeId: 'titan-world',
        storeName: 'Titan World',
        floor: 1,
        unit: 'Unit 106',
        wing: 'North Promenade',
        pickupCode: 'PK-TW-7914',
        status: 'READY_FOR_PICKUP',
        subtotal: 2290,
        pickupInstructions: 'Present code PK-TW-7914 at Titan Customer Care Counter (Floor 1, Unit 106).',
        acceptedAt: dateStr2,
        readyAt: dateStr2,
        statusHistory: [
          { status: 'PENDING_ACCEPTANCE', timestamp: dateStr2, note: 'Order assigned to Titan World', actor: 'System' },
          { status: 'PROCESSING', timestamp: dateStr2, note: 'Watch tested and gift-wrapped', actor: 'Vikram S' },
          { status: 'READY_FOR_PICKUP', timestamp: dateStr2, note: 'Ready at Floor 1 Counter', actor: 'Vikram S' },
        ],
        items: [
          {
            productId: 'wt-04',
            name: 'Titan Heritage Tan Leather Field Watch',
            brand: 'Titan',
            category: 'Watches',
            variant: 'Tan Leather / 40mm',
            price: 2290,
            originalPrice: 3290,
            quantity: 1,
            image: '/images/products/wt-04.webp',
            artworkType: 'watch',
            storeId: 'titan-world',
            storeName: 'Titan World',
            floor: 1,
            storeLocation: 'Floor 1 · North Promenade',
          },
        ],
      },
      {
        storeId: 'campus-shoes',
        storeName: 'Campus Activewear',
        floor: 2,
        unit: 'Unit 208',
        wing: 'South Promenade',
        pickupCode: 'PK-CA-7914',
        status: 'PROCESSING',
        subtotal: 1899,
        pickupInstructions: 'Visit Floor 2 Footwear counter. Code: PK-CA-7914.',
        acceptedAt: dateStr2,
        statusHistory: [
          { status: 'PENDING_ACCEPTANCE', timestamp: dateStr2, note: 'Order assigned to Campus Activewear', actor: 'System' },
          { status: 'PROCESSING', timestamp: dateStr2, note: 'Order accepted, boxing size UK 8', actor: 'Anand T' },
        ],
        items: [
          {
            productId: 'sn-03',
            name: 'Campus Aero Low-Top Canvas Sneaker',
            brand: 'Campus',
            category: 'Sneakers and footwear',
            variant: 'UK 8',
            price: 1899,
            originalPrice: 2499,
            quantity: 1,
            image: '/images/products/sn-03.webp',
            artworkType: 'sneakers',
            storeId: 'campus-shoes',
            storeName: 'Campus Activewear',
            floor: 2,
            storeLocation: 'Floor 2 · South Promenade',
          },
        ],
      },
    ],
  };

  const initialNotifications: CustomerNotification[] = [
    {
      id: 'notif-1',
      orderId: 'MLR-ORD-2026-7914',
      title: 'Order Ready for Pickup at Titan World',
      message: 'Your Titan watch is ready! Present code PK-TW-7914 at Floor 1, Unit 106.',
      timestamp: dateStr2,
      type: 'READY_FOR_PICKUP',
      read: false,
      storeId: 'titan-world',
      storeName: 'Titan World',
      pickupCode: 'PK-TW-7914',
    },
    {
      id: 'notif-2',
      orderId: 'MLR-ORD-2026-7914',
      title: 'Store Processing: Campus Activewear',
      message: 'Campus Activewear has accepted your order and is preparing your sneakers.',
      timestamp: dateStr2,
      type: 'STORE_ACCEPTED',
      read: false,
      storeId: 'campus-shoes',
      storeName: 'Campus Activewear',
    },
    {
      id: 'notif-3',
      orderId: 'MLR-ORD-2026-7914',
      title: 'Order Reserved #MLR-ORD-2026-7914',
      message: 'Your multi-store order totaling ₹3,689 is confirmed. Pay upon pickup at store counters.',
      timestamp: dateStr2,
      type: 'ORDER_PLACED',
      read: true,
    },
  ];

  return {
    orders: [order2, order1],
    notifications: initialNotifications,
    inventoryOverrides: {},
  };
}

function loadDatabase(): DatabaseSchema {
  if (dbCache) return dbCache;
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.orders)) {
        dbCache = {
          orders: parsed.orders,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          inventoryOverrides: parsed.inventoryOverrides || {},
        };
        return dbCache;
      }
    } catch (e) {
      console.error('Failed reading mallora orders db, reinitializing with demo data:', e);
    }
  }

  const initial = getInitialDemoOrders();
  saveDatabase(initial);
  dbCache = initial;
  return dbCache;
}

function saveDatabase(db: DatabaseSchema) {
  ensureDataDir();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    dbCache = db;
  } catch (err) {
    console.error('Failed writing mallora orders db:', err);
  }
}

function generatePickupCode(storeId: string): string {
  const prefix = storeId
    .split('-')
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 3) || 'PK';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PK-${prefix}-${rand}`;
}

export const OrderManager = {
  getAllOrders(): Order[] {
    return loadDatabase().orders;
  },

  getOrderById(id: string): Order | null {
    const orders = loadDatabase().orders;
    return orders.find((o) => o.id === id) || null;
  },

  getOrdersForCustomer(phoneOrEmail?: string): Order[] {
    const orders = loadDatabase().orders;
    if (!phoneOrEmail) return orders;
    const clean = phoneOrEmail.trim().toLowerCase();
    return orders.filter(
      (o) =>
        o.customer.phone.toLowerCase().includes(clean) ||
        o.customer.email.toLowerCase().includes(clean)
    );
  },

  createOrder(payload: {
    customer: CustomerInfo;
    fulfilmentType: FulfilmentType;
    paymentMethod: PaymentMethod;
    paymentStatus?: PaymentStatus;
    items: Array<{ productId: string; variant: string; quantity: number }>;
    couponCode?: string;
    gatewayPaymentId?: string;
  }): { success: boolean; order?: Order; error?: string } {
    if (!payload.items || payload.items.length === 0) {
      return { success: false, error: 'Cannot create an empty order.' };
    }
    if (!payload.customer?.name?.trim() || !payload.customer?.phone?.trim()) {
      return { success: false, error: 'Customer name and valid phone number are required.' };
    }

    const prodMap = new Map(MALL_PRODUCTS.map((p) => [p.id, p]));
    const storeMap = new Map(MALL_STORES.map((s) => [s.id, s]));
    const db = loadDatabase();

    // Group items by store and calculate exact prices strictly on server
    const storeGroups = new Map<string, OrderItem[]>();
    let computedSubtotal = 0;

    for (const item of payload.items) {
      const prod = prodMap.get(item.productId);
      if (!prod) {
        return { success: false, error: `Invalid product ID: ${item.productId}` };
      }
      const qty = Math.max(1, Math.floor(item.quantity || 1));
      const lineCost = prod.price * qty;
      computedSubtotal += lineCost;

      const orderItem: OrderItem = {
        productId: prod.id,
        name: prod.name,
        brand: prod.brand,
        category: prod.category,
        variant: item.variant || prod.variants[0] || 'Standard',
        price: prod.price,
        originalPrice: prod.originalPrice,
        quantity: qty,
        image: prod.image,
        artworkType: prod.artworkType,
        storeId: prod.storeId,
        storeName: prod.storeName,
        floor: prod.floor,
        storeLocation: prod.storeLocation,
      };

      const existingGroup = storeGroups.get(prod.storeId) || [];
      existingGroup.push(orderItem);
      storeGroups.set(prod.storeId, existingGroup);
    }

    // Verify discount code on server
    let computedDiscount = 0;
    const cleanedCode = (payload.couponCode || '').trim().toUpperCase();
    if (cleanedCode) {
      const offer = MALL_OFFERS.find((o) => o.promoCode === cleanedCode);
      if (offer) {
        if (!offer.minSpend || computedSubtotal >= offer.minSpend) {
          if (offer.promoCode === 'NIKE15') computedDiscount = Math.round(computedSubtotal * 0.15);
          else if (offer.promoCode === 'CROMA3K' && computedSubtotal >= 10000) computedDiscount = 3000;
          else if (offer.promoCode === 'LIFESTYLE1K' && computedSubtotal >= 5999) computedDiscount = 1000;
          else if (offer.promoCode === 'TITAN10' && computedSubtotal >= 3000)
            computedDiscount = Math.min(4500, Math.round(computedSubtotal * 0.1));
          else if (offer.promoCode === 'NYKAA15' && computedSubtotal >= 1999)
            computedDiscount = Math.round(computedSubtotal * 0.15);
          else if (offer.promoCode === 'DESK20' && computedSubtotal >= 2500)
            computedDiscount = Math.round(computedSubtotal * 0.2);
          else if (offer.promoCode === 'KIDS25' && computedSubtotal >= 1800)
            computedDiscount = Math.round(computedSubtotal * 0.25);
          else if (offer.promoCode === 'SMART15' && computedSubtotal >= 1200)
            computedDiscount = Math.round(computedSubtotal * 0.15);
          else computedDiscount = Math.round(computedSubtotal * 0.1);
        }
      }
    }

    const finalPayable = Math.max(0, computedSubtotal - computedDiscount);
    const orderId = `MLR-ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const storeOrders: StoreSubOrder[] = [];
    const newNotifications: CustomerNotification[] = [];

    for (const [storeId, items] of storeGroups.entries()) {
      const storeInfo = storeMap.get(storeId);
      const storeName = storeInfo?.name || items[0]?.storeName || storeId;
      const floor = storeInfo?.floor || items[0]?.floor || 1;
      const unit = storeInfo?.unit || 'Main Concourse';
      const wing = storeInfo?.wing || 'Central Galleria';
      const pickupCode = generatePickupCode(storeId);
      const storeSubtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

      const subOrder: StoreSubOrder = {
        storeId,
        storeName,
        floor,
        unit,
        wing,
        pickupCode,
        status: 'PENDING_ACCEPTANCE',
        items,
        subtotal: storeSubtotal,
        pickupInstructions:
          payload.fulfilmentType === 'STORE_PICKUP'
            ? `Collect items at ${storeName} (Floor ${floor}, ${wing}, ${unit}). Present pickup code ${pickupCode}.`
            : `Order will be dispatched by ${storeName} (Floor ${floor}) for direct city delivery.`,
        statusHistory: [
          {
            status: 'PENDING_ACCEPTANCE',
            timestamp: nowIso,
            note: `Sub-order created with ${items.length} product(s). Pickup code: ${pickupCode}`,
            actor: 'System',
          },
        ],
      };
      storeOrders.push(subOrder);

      newNotifications.push({
        id: `notif-${Date.now()}-${storeId}`,
        orderId,
        title: `Pickup Code Generated for ${storeName}`,
        message: `Your pickup code for ${storeName} (Floor ${floor}) is ${pickupCode}. Staff will prepare your items shortly.`,
        timestamp: nowIso,
        type: 'READY_FOR_PICKUP',
        read: false,
        storeId,
        storeName,
        pickupCode,
      });
    }

    const initialOverallStatus: OrderOverallStatus =
      payload.paymentMethod === 'ONLINE_GATEWAY' ? 'PAYMENT_CONFIRMED' : 'ORDER_PLACED';

    const newOrder: Order = {
      id: orderId,
      createdAt: nowIso,
      updatedAt: nowIso,
      customer: payload.customer,
      fulfilmentType: payload.fulfilmentType,
      paymentMethod: payload.paymentMethod,
      paymentStatus:
        payload.paymentStatus ||
        (payload.paymentMethod === 'ONLINE_GATEWAY' ? 'PAID' : 'PAY_AT_COUNTER'),
      subtotal: computedSubtotal,
      discount: computedDiscount,
      couponCode: cleanedCode || undefined,
      totalAmount: finalPayable,
      overallStatus: initialOverallStatus,
      gatewayPaymentId: payload.gatewayPaymentId,
      storeOrders,
      statusHistory: [
        {
          status: 'ORDER_PLACED',
          timestamp: nowIso,
          note: `Multi-store order confirmed across ${storeOrders.length} store(s). Total: ₹${finalPayable.toLocaleString('en-IN')}`,
          actor: 'Customer',
        },
      ],
    };

    newNotifications.unshift({
      id: `notif-${Date.now()}-confirmed`,
      orderId,
      title: `Order ${orderId} Confirmed`,
      message: `Your order containing ${payload.items.length} item(s) from ${storeOrders.length} store(s) is confirmed.`,
      timestamp: nowIso,
      type: 'ORDER_PLACED',
      read: false,
    });

    db.orders.unshift(newOrder);
    db.notifications.unshift(...newNotifications);
    saveDatabase(db);

    return { success: true, order: newOrder };
  },

  // Store Portal Methods
  getStoreOrders(storeId: string): { storeId: string; subOrders: Array<{ orderId: string; subOrder: StoreSubOrder; customer: CustomerInfo; createdAt: string; paymentStatus: PaymentStatus }> } {
    const db = loadDatabase();
    const result: Array<{
      orderId: string;
      subOrder: StoreSubOrder;
      customer: CustomerInfo;
      createdAt: string;
      paymentStatus: PaymentStatus;
    }> = [];

    for (const order of db.orders) {
      const match = order.storeOrders.find((s) => s.storeId === storeId);
      if (match) {
        result.push({
          orderId: order.id,
          subOrder: match,
          customer: order.customer,
          createdAt: order.createdAt,
          paymentStatus: order.paymentStatus,
        });
      }
    }

    return { storeId, subOrders: result };
  },

  acceptStoreSubOrder(orderId: string, storeId: string, staffName = 'Store Staff'): { success: boolean; error?: string } {
    const db = loadDatabase();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    const subOrder = order.storeOrders.find((s) => s.storeId === storeId);
    if (!subOrder) return { success: false, error: 'Store sub-order not found' };

    const nowIso = new Date().toISOString();
    subOrder.status = 'PROCESSING';
    subOrder.acceptedAt = nowIso;
    subOrder.statusHistory.push({
      status: 'PROCESSING',
      timestamp: nowIso,
      note: `Order accepted by ${staffName}. Packaging items in progress.`,
      actor: staffName,
    });

    // Check if overall order moves to STORE_PROCESSING
    if (order.overallStatus === 'ORDER_PLACED' || order.overallStatus === 'PAYMENT_CONFIRMED') {
      order.overallStatus = 'STORE_PROCESSING';
      order.statusHistory.push({
        status: 'STORE_PROCESSING',
        timestamp: nowIso,
        note: `${subOrder.storeName} is processing the items.`,
        actor: staffName,
      });
    }

    db.notifications.unshift({
      id: `notif-${Date.now()}-accepted`,
      orderId,
      title: `${subOrder.storeName} Accepted Your Order`,
      message: `${subOrder.storeName} staff (${staffName}) has confirmed your items and is packing them.`,
      timestamp: nowIso,
      type: 'STORE_ACCEPTED',
      read: false,
      storeId,
      storeName: subOrder.storeName,
    });

    saveDatabase(db);
    return { success: true };
  },

  markStoreSubOrderReady(orderId: string, storeId: string, staffName = 'Store Staff'): { success: boolean; error?: string } {
    const db = loadDatabase();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    const subOrder = order.storeOrders.find((s) => s.storeId === storeId);
    if (!subOrder) return { success: false, error: 'Store sub-order not found' };

    const nowIso = new Date().toISOString();
    subOrder.status = 'READY_FOR_PICKUP';
    subOrder.readyAt = nowIso;
    subOrder.statusHistory.push({
      status: 'READY_FOR_PICKUP',
      timestamp: nowIso,
      note: `Packed and placed at pickup counter. Customer code: ${subOrder.pickupCode}`,
      actor: staffName,
    });

    // If at least one store is ready, mark overall ready
    order.overallStatus = 'READY_FOR_PICKUP';
    order.statusHistory.push({
      status: 'READY_FOR_PICKUP',
      timestamp: nowIso,
      note: `${subOrder.storeName} order is ready for pickup!`,
      actor: staffName,
    });

    db.notifications.unshift({
      id: `notif-${Date.now()}-ready`,
      orderId,
      title: `Ready for Pickup at ${subOrder.storeName}!`,
      message: `Your package is waiting at Floor ${subOrder.floor}, ${subOrder.unit}. Present code ${subOrder.pickupCode}.`,
      timestamp: nowIso,
      type: 'READY_FOR_PICKUP',
      read: false,
      storeId,
      storeName: subOrder.storeName,
      pickupCode: subOrder.pickupCode,
    });

    saveDatabase(db);
    return { success: true };
  },

  verifyAndCollectPickup(
    orderId: string,
    storeId: string,
    inputCode: string,
    staffName = 'Store Staff'
  ): { success: boolean; error?: string; collectedSubOrder?: StoreSubOrder } {
    const db = loadDatabase();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    const subOrder = order.storeOrders.find((s) => s.storeId === storeId);
    if (!subOrder) return { success: false, error: 'Store sub-order not found' };

    const cleanInput = (inputCode || '').trim().toUpperCase();
    const expected = subOrder.pickupCode.toUpperCase();

    if (cleanInput !== expected) {
      return {
        success: false,
        error: `Incorrect pickup code! Provided: "${cleanInput}". Please ask customer for code in format ${subOrder.pickupCode.slice(0, 5)}...`,
      };
    }

    const nowIso = new Date().toISOString();
    subOrder.status = 'COLLECTED';
    subOrder.collectedAt = nowIso;
    subOrder.verifiedByStaff = staffName;
    subOrder.statusHistory.push({
      status: 'COLLECTED',
      timestamp: nowIso,
      note: `Pickup code ${cleanInput} verified by ${staffName}. Order handed over to customer.`,
      actor: staffName,
    });

    // If payment was pay-at-counter, mark as PAID upon collection
    if (order.paymentStatus === 'PAY_AT_COUNTER') {
      order.paymentStatus = 'PAID';
    }

    // Check if ALL store orders are collected
    const allCollected = order.storeOrders.every((s) => s.status === 'COLLECTED');
    if (allCollected) {
      order.overallStatus = 'COMPLETED';
      order.statusHistory.push({
        status: 'COMPLETED',
        timestamp: nowIso,
        note: 'All store orders collected by customer. Multi-store transaction completed.',
        actor: 'System',
      });
    }

    db.notifications.unshift({
      id: `notif-${Date.now()}-collected`,
      orderId,
      title: `Package Collected: ${subOrder.storeName}`,
      message: `Pickup verified by ${staffName}. Thank you for shopping at ${subOrder.storeName}!`,
      timestamp: nowIso,
      type: 'ORDER_COLLECTED',
      read: false,
      storeId,
      storeName: subOrder.storeName,
    });

    saveDatabase(db);
    return { success: true, collectedSubOrder: subOrder };
  },

  cancelOrder(orderId: string, reason = 'Customer requested cancellation'): { success: boolean; error?: string } {
    const db = loadDatabase();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    // Check cancellation eligibility: cannot cancel if any store has already handed over or is marked collected
    const hasCollected = order.storeOrders.some((s) => s.status === 'COLLECTED');
    if (hasCollected) {
      return { success: false, error: 'Cannot cancel order because one or more store packages have already been collected.' };
    }

    const nowIso = new Date().toISOString();
    order.overallStatus = 'CANCELLED';
    if (order.paymentStatus === 'PAID') {
      order.paymentStatus = 'REFUNDED';
    }

    order.statusHistory.push({
      status: 'CANCELLED',
      timestamp: nowIso,
      note: `Order cancelled. Reason: ${reason}`,
      actor: 'Customer',
    });

    for (const sub of order.storeOrders) {
      sub.status = 'CANCELLED';
      sub.statusHistory.push({
        status: 'CANCELLED',
        timestamp: nowIso,
        note: `Order cancelled by customer.`,
        actor: 'System',
      });
    }

    db.notifications.unshift({
      id: `notif-${Date.now()}-cancelled`,
      orderId,
      title: `Order ${orderId} Cancelled`,
      message: `Your order has been cancelled. Any payments will be refunded per policy.`,
      timestamp: nowIso,
      type: 'ORDER_CANCELLED',
      read: false,
    });

    saveDatabase(db);
    return { success: true };
  },

  // Inventory Management
  getStoreInventory(storeId: string) {
    const db = loadDatabase();
    const products = MALL_PRODUCTS.filter((p) => p.storeId === storeId);
    return products.map((p) => {
      const key = `${storeId}:${p.id}`;
      const override = db.inventoryOverrides[key];
      return {
        productId: p.id,
        name: p.name,
        brand: p.brand,
        category: p.category,
        price: p.price,
        stockStatus: override?.status || 'IN_STOCK',
        stockQuantity: override ? override.stockQuantity : 15,
        lastUpdated: override?.lastUpdated || new Date().toISOString(),
      };
    });
  },

  updateStoreInventory(
    storeId: string,
    productId: string,
    status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK',
    stockQuantity: number
  ) {
    const db = loadDatabase();
    const key = `${storeId}:${productId}`;
    db.inventoryOverrides[key] = {
      storeId,
      productId,
      status,
      stockQuantity,
      lastUpdated: new Date().toISOString(),
    };
    saveDatabase(db);
    return { success: true, updated: db.inventoryOverrides[key] };
  },

  // Notifications
  getNotifications(): CustomerNotification[] {
    return loadDatabase().notifications;
  },

  markNotificationRead(id: string) {
    const db = loadDatabase();
    const notif = db.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      saveDatabase(db);
    }
    return { success: true };
  },

  markAllNotificationsRead() {
    const db = loadDatabase();
    db.notifications.forEach((n) => {
      n.read = true;
    });
    saveDatabase(db);
    return { success: true };
  },
};
