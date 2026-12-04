import { FloorNumber } from '../data/mallData';
import { Product, ProductArtworkType } from '../data/productsData';

export type FulfilmentType = 'STORE_PICKUP' | 'HOME_DELIVERY';
export type PaymentMethod = 'ONLINE_GATEWAY' | 'PAY_AT_COUNTER';
export type PaymentStatus = 'PAID' | 'PAY_AT_COUNTER' | 'FAILED' | 'REFUNDED';

export type OrderOverallStatus =
  | 'ORDER_PLACED'
  | 'PAYMENT_CONFIRMED'
  | 'STORE_PROCESSING'
  | 'READY_FOR_PICKUP'
  | 'COMPLETED'
  | 'CANCELLED';

export type StoreSubOrderStatus =
  | 'PENDING_ACCEPTANCE'
  | 'PROCESSING'
  | 'READY_FOR_PICKUP'
  | 'COLLECTED'
  | 'CANCELLED'
  | 'REJECTED';

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  address?: {
    street: string;
    area: string;
    city: string;
    pincode: string;
    landmark?: string;
  };
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  category: string;
  variant: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image?: string;
  artworkType?: ProductArtworkType;
  storeId: string;
  storeName: string;
  floor: FloorNumber;
  storeLocation: string;
}

export interface StoreSubOrder {
  storeId: string;
  storeName: string;
  floor: FloorNumber;
  unit: string;
  wing: string;
  pickupCode: string;
  status: StoreSubOrderStatus;
  items: OrderItem[];
  subtotal: number;
  pickupInstructions: string;
  acceptedAt?: string;
  readyAt?: string;
  collectedAt?: string;
  verifiedByStaff?: string;
  rejectionReason?: string;
  statusHistory: Array<{
    status: StoreSubOrderStatus;
    timestamp: string;
    note: string;
    actor: string;
  }>;
}

export interface Order {
  id: string; // e.g., 'MLR-ORD-2026-4821'
  createdAt: string;
  updatedAt: string;
  customer: CustomerInfo;
  fulfilmentType: FulfilmentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discount: number;
  couponCode?: string;
  totalAmount: number;
  overallStatus: OrderOverallStatus;
  storeOrders: StoreSubOrder[];
  gatewayPaymentId?: string;
  statusHistory: Array<{
    status: OrderOverallStatus;
    timestamp: string;
    note: string;
    actor: string;
  }>;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
  addedAt: string;
}

export interface SavedForLaterItem {
  product: Product;
  variant: string;
  savedAt: string;
}

export type NotificationType =
  | 'ORDER_PLACED'
  | 'PAYMENT_VERIFIED'
  | 'STORE_ACCEPTED'
  | 'READY_FOR_PICKUP'
  | 'ORDER_COLLECTED'
  | 'ORDER_CANCELLED';

export interface CustomerNotification {
  id: string;
  orderId: string;
  title: string;
  message: string;
  timestamp: string;
  type: NotificationType;
  read: boolean;
  storeId?: string;
  storeName?: string;
  pickupCode?: string;
}

export interface StoreInventoryStatus {
  storeId: string;
  productId: string;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  stockQuantity: number;
  lastUpdated: string;
}

export interface GatewayStatusResponse {
  configured: boolean;
  provider: 'RAZORPAY';
  keyIdAvailable: boolean;
  inStorePaymentSupported: boolean;
  message: string;
}
