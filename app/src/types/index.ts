export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  role: 'customer' | 'admin' | 'producer';
  addresses: Address[];
  wishlist: string[];
}

export interface Address {
  _id?: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  comparePrice?: number;
  category: string;
  brand: string;
  compatibleModels: { model: string; screenSize: string }[];
  images: { url: string; alt: string; isMain: boolean }[];
  variants: {
    color: string;
    colorCode: string;
    stock: number;
    sku: string;
    priceModifier?: number;
  }[];
  isCustomizable: boolean;
  customizationOptions: {
    allowImage: boolean;
    allowText: boolean;
    maxTextLength: number;
    availableFonts: string[];
    availableColors: string[];
  };
  rating: number;
  reviewCount: number;
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
}

export interface CartItem {
  _id: string;
  product: Product;
  variant?: { color: string; sku: string };
  quantity: number;
  customization?: {
    image?: string;
    text?: string;
    font?: string;
    textColor?: string;
  };
}

export interface Cart {
  items: CartItem[];
  coupon?: {
    code: string;
    discount: number;
    type: 'percentage' | 'fixed';
  };
  subtotal: number;
  discount: number;
  total: number;
  itemCount: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string;
  items: {
    product: Product;
    variant?: { color: string; sku: string };
    quantity: number;
    price: number;
    customization?: any;
    subtotal: number;
  }[];
  shippingAddress: Address & { firstName: string; lastName: string; phone: string };
  billingAddress: Address & { firstName: string; lastName: string };
  paymentMethod: {
    type: 'card' | 'paypal' | 'transfer' | 'cash';
    last4?: string;
    brand?: string;
  };
  paymentStatus: 'pending' | 'processing' | 'paid' | 'failed' | 'refunded';
  orderStatus: string;
  statusHistory: {
    status: string;
    timestamp: string;
    note?: string;
  }[];
  tracking: {
    carrier?: string;
    carrierCode?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    estimatedDelivery?: string;
    events: {
      status: string;
      location: string;
      timestamp: string;
      description: string;
      icon: string;
    }[];
  };
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingEvent {
  status: string;
  location: string;
  timestamp: string;
  description: string;
  icon: string;
}
