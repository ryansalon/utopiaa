"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import {
  MenuItem,
  CustomizationSelection,
  calculateCustomizationExtra,
  formatCustomizationSummary,
} from "@/data/menu";

export type FulfillmentType = "sunset-preorder" | "pickup" | "dine-in" | "delivery";
export type PaymentMethod = "gcash" | "maya" | "card" | "cash";
export type OrderStatus = "received" | "brewing" | "ready" | "completed";
export type TimeMood = "morning" | "sunset";

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  quantity: number;
  customization?: CustomizationSelection;
  unitPrice: number;
  summary: string;
}

export interface CafeOrder {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  fulfillmentDetail: string; // e.g., "4:30 PM Sunset Slot", "Table 4", "Brgy. Poblacion"
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pay-at-counter";
  paymentReference: string;
  items: {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    summary: string;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes?: string;
  status: OrderStatus;
}

interface CafeContextValue {
  timeMood: TimeMood;
  setTimeMood: (mood: TimeMood) => void;
  toggleTimeMood: () => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: MenuItem, customization?: CustomizationSelection, quantity?: number) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  customizingItem: MenuItem | null;
  setCustomizingItem: (item: MenuItem | null) => void;

  fulfillment: FulfillmentType;
  setFulfillment: (f: FulfillmentType) => void;
  sunsetSlot: string;
  setSunsetSlot: (slot: string) => void;
  tableNumber: string;
  setTableNumber: (table: string) => void;
  deliveryAddress: string;
  setDeliveryAddress: (addr: string) => void;

  orders: CafeOrder[];
  activeOrder: CafeOrder | null;
  setActiveOrderId: (id: string | null) => void;
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => CafeOrder;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  seedSampleOrder: () => CafeOrder;
  toastMessage: string | null;
}

const CART_STORAGE_KEY = "utopia_cafe_cart_v1";
const ORDERS_STORAGE_KEY = "utopia_cafe_orders_v1";
const ACTIVE_ORDER_KEY = "utopia_cafe_active_order_v1";
const CHANNEL_NAME = "utopia_cafe_orders_channel";

const CafeContext = createContext<CafeContextValue | undefined>(undefined);

function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `UTP-${num}`;
}

function generatePaymentRef(method: PaymentMethod): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const prefix = method === "gcash" ? "GC" : method === "maya" ? "MY" : method === "card" ? "CD" : "CS";
  return `${prefix}-${suffix}`;
}

export function CafeProvider({ children }: { children: React.ReactNode }) {
  const [timeMood, setTimeMood] = useState<TimeMood>("sunset");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<CafeOrder[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  const [fulfillment, setFulfillment] = useState<FulfillmentType>("sunset-preorder");
  const [sunsetSlot, setSunsetSlot] = useState("4:30 PM");
  const [tableNumber, setTableNumber] = useState("Deck Table 3");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // Load persisted cart & orders on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedActive = localStorage.getItem(ACTIVE_ORDER_KEY);
      if (savedActive) setActiveOrderId(savedActive);
    } catch {
      // Ignore storage read issues in restricted environments
    }

    // Real-time cross-tab sync for the /kitchen pitch demo
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        if (event.data?.type === "ORDERS_UPDATED" && Array.isArray(event.data.orders)) {
          setOrders(event.data.orders);
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === ORDERS_STORAGE_KEY && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      channelRef.current?.close();
    };
  }, []);

  const persistCart = useCallback((next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const persistOrders = useCallback((next: CafeOrder[]) => {
    setOrders(next);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    channelRef.current?.postMessage({ type: "ORDERS_UPDATED", orders: next });
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, customization?: CustomizationSelection, quantity = 1) => {
      const effectiveCustomization: CustomizationSelection | undefined = item.customizable
        ? {
            temperature: customization?.temperature ?? item.defaultTemp ?? "Iced",
            size: customization?.size ?? "Regular (12oz)",
            milk: item.supportsMilk ? customization?.milk ?? "Full Cream" : undefined,
            sweetness: item.supportsSweetness ? customization?.sweetness ?? "Regular (100%)" : undefined,
            extraShot: customization?.extraShot ?? false,
            notes: customization?.notes ?? "",
          }
        : undefined;

      const summary = formatCustomizationSummary(effectiveCustomization);
      const unitPrice = item.price + calculateCustomizationExtra(effectiveCustomization);
      const cartKey = `${item.id}::${summary}`;

      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === cartKey);
        const next = existing
          ? prev.map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantity } : c))
          : [...prev, { cartKey, item, quantity, customization: effectiveCustomization, unitPrice, summary }];
        try {
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      showToast(`Added ${item.name} to order`);
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (cartKey: string, delta: number) => {
      const next = cart
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0);
      persistCart(next);
    },
    [cart, persistCart]
  );

  const removeFromCart = useCallback(
    (cartKey: string) => {
      persistCart(cart.filter((c) => c.cartKey !== cartKey));
    },
    [cart, persistCart]
  );

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const cartSubtotal = cart.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);

  const placeOrder = useCallback(
    ({
      customerName,
      customerPhone,
      paymentMethod,
      notes,
    }: {
      customerName: string;
      customerPhone: string;
      paymentMethod: PaymentMethod;
      notes?: string;
    }): CafeOrder => {
      const deliveryFee = fulfillment === "delivery" ? 45 : 0;
      const fulfillmentDetail =
        fulfillment === "sunset-preorder"
          ? `Sunset Arrival · ${sunsetSlot}`
          : fulfillment === "pickup"
          ? "Counter Pickup (~15 min)"
          : fulfillment === "dine-in"
          ? tableNumber || "Cliffside Deck"
          : deliveryAddress || "Mambajao Town Proper";

      const newOrder: CafeOrder = {
        id: generateOrderCode(),
        createdAt: new Date().toISOString(),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        fulfillment,
        fulfillmentDetail,
        paymentMethod,
        paymentStatus: paymentMethod === "cash" ? "pay-at-counter" : "paid",
        paymentReference: generatePaymentRef(paymentMethod),
        items: cart.map((c) => ({
          id: c.item.id,
          name: c.item.name,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          summary: c.summary,
        })),
        subtotal: cartSubtotal,
        deliveryFee,
        total: cartSubtotal + deliveryFee,
        notes: notes?.trim() || undefined,
        status: "received",
      };

      const nextOrders = [newOrder, ...orders];
      persistOrders(nextOrders);
      setActiveOrderId(newOrder.id);
      try {
        localStorage.setItem(ACTIVE_ORDER_KEY, newOrder.id);
      } catch {
        // ignore
      }
      persistCart([]);
      return newOrder;
    },
    [cart, cartSubtotal, deliveryAddress, fulfillment, orders, persistCart, persistOrders, sunsetSlot, tableNumber]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      const next = orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
      persistOrders(next);
    },
    [orders, persistOrders]
  );

  const seedSampleOrder = useCallback((): CafeOrder => {
    const sample: CafeOrder = {
      id: generateOrderCode(),
      createdAt: new Date().toISOString(),
      customerName: "Camille & Marco",
      customerPhone: "0917 552 8190",
      fulfillment: "sunset-preorder",
      fulfillmentDetail: "Sunset Arrival · 4:30 PM",
      paymentMethod: "gcash",
      paymentStatus: "paid",
      paymentReference: generatePaymentRef("gcash"),
      items: [
        {
          id: "utopia-spanish-latte",
          name: "Quiboro Spanish Latte",
          quantity: 2,
          unitPrice: 200,
          summary: "Iced · Regular · Oat Milk · Less Sweet",
        },
        {
          id: "toasted-banana-bread",
          name: "Toasted Walnut Banana Bread",
          quantity: 1,
          unitPrice: 135,
          summary: "",
        },
      ],
      subtotal: 535,
      deliveryFee: 0,
      total: 535,
      notes: "Hoping for a White Island rail table if open!",
      status: "received",
    };
    const next = [sample, ...orders];
    persistOrders(next);
    return sample;
  }, [orders, persistOrders]);

  const activeOrder = orders.find((o) => o.id === activeOrderId) ?? null;

  const toggleTimeMood = useCallback(() => {
    setTimeMood((prev) => (prev === "morning" ? "sunset" : "morning"));
  }, []);

  return (
    <CafeContext.Provider
      value={{
        timeMood,
        setTimeMood,
        toggleTimeMood,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isChatOpen,
        setIsChatOpen,
        customizingItem,
        setCustomizingItem,
        fulfillment,
        setFulfillment,
        sunsetSlot,
        setSunsetSlot,
        tableNumber,
        setTableNumber,
        deliveryAddress,
        setDeliveryAddress,
        orders,
        activeOrder,
        setActiveOrderId,
        placeOrder,
        updateOrderStatus,
        seedSampleOrder,
        toastMessage,
      }}
    >
      {children}
    </CafeContext.Provider>
  );
}

export function useCafe() {
  const ctx = useContext(CafeContext);
  if (!ctx) throw new Error("useCafe must be used inside CafeProvider");
  return ctx;
}
