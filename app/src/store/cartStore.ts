import { create } from 'zustand';
import { Cart, CartItem } from '@/types';

interface CartState extends Cart {
  isLoading: boolean;
  setCart: (cart: Partial<Cart>) => void;
  addItem: (item: CartItem) => void;
  updateItemQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  setCoupon: (coupon: Cart['coupon']) => void;
  setLoading: (loading: boolean) => void;
}

const initialState: Omit<CartState, 'setCart' | 'addItem' | 'updateItemQuantity' | 'removeItem' | 'clearCart' | 'setCoupon' | 'setLoading'> = {
  items: [],
  subtotal: 0,
  discount: 0,
  total: 0,
  itemCount: 0,
  isLoading: false
};

export const useCartStore = create<CartState>((set) => ({
  ...initialState,
  
  setCart: (cart) => set((state) => ({ ...state, ...cart })),
  
  addItem: (item) => set((state) => {
    const existingIndex = state.items.findIndex(
      (i) => i.product._id === item.product._id && i.variant?.color === item.variant?.color
    );
    
    let newItems;
    if (existingIndex > -1) {
      newItems = [...state.items];
      newItems[existingIndex].quantity += item.quantity;
    } else {
      newItems = [...state.items, item];
    }
    
    return { ...state, items: newItems };
  }),
  
  updateItemQuantity: (itemId, quantity) => set((state) => ({
    ...state,
    items: quantity <= 0
      ? state.items.filter((i) => i._id !== itemId)
      : state.items.map((i) => i._id === itemId ? { ...i, quantity } : i)
  })),
  
  removeItem: (itemId) => set((state) => ({
    ...state,
    items: state.items.filter((i) => i._id !== itemId)
  })),
  
  clearCart: () => set(initialState),
  
  setCoupon: (coupon) => set((state) => ({ ...state, coupon })),
  
  setLoading: (loading) => set((state) => ({ ...state, isLoading: loading }))
}));
