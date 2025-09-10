import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  sellerId: string;
}

interface CartState {
  items: CartItem[];
  total: number;
}

type CartAction =
  | { type: 'SET_CART'; payload: CartItem[] }
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'quantity'> }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' };

const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  addToCart: (item: Omit<CartItem, 'quantity'>) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
} | null>(null);

const calcTotal = (items: CartItem[]) => items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'SET_CART': {
      return { items: action.payload, total: calcTotal(action.payload) };
    }
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      if (existingItem) {
        const updatedItems = state.items.map(item =>
          item.id === action.payload.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        return { items: updatedItems, total: calcTotal(updatedItems) };
      } else {
        const newItems = [...state.items, { ...action.payload, quantity: 1 }];
        return { items: newItems, total: calcTotal(newItems) };
      }
    }
    case 'REMOVE_ITEM': {
      const filteredItems = state.items.filter(item => item.id !== action.payload);
      return { items: filteredItems, total: calcTotal(filteredItems) };
    }
    case 'UPDATE_QUANTITY': {
      const updatedItems = state.items.map(item =>
        item.id === action.payload.id 
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter(item => item.quantity > 0);
      return { items: updatedItems, total: calcTotal(updatedItems) };
    }
    case 'CLEAR_CART':
      return { items: [], total: 0 };
    default:
      return state;
  }
};

const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const hasToken = () => !!localStorage.getItem('auth_token');

const mapApiToItems = (api: any[]): CartItem[] =>
  api.map(it => ({
    id: it.productId || it.id,
    name: it.name,
    price: it.price,
    image: it.image,
    quantity: it.quantity,
    sellerId: it.sellerId,
  }));

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0 });

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart', { headers: { 'Content-Type': 'application/json', ...getAuthHeader() } });
      if (!res.ok) {
        dispatch({ type: 'SET_CART', payload: [] });
        return;
      }
      const data = await res.json();
      const items = Array.isArray(data?.items) ? mapApiToItems(data.items) : [];
      dispatch({ type: 'SET_CART', payload: items });
    } catch {
      dispatch({ type: 'SET_CART', payload: [] });
    }
  };

  useEffect(() => {
    fetchCart();
    const handler = () => fetchCart();
    window.addEventListener('auth_token_updated', handler);
    return () => window.removeEventListener('auth_token_updated', handler);
  }, []);

  const addToCart = async (item: Omit<CartItem, 'quantity'>) => {
    if (!hasToken()) {
      return Promise.reject(new Error('AUTH_REQUIRED'));
    }
    dispatch({ type: 'ADD_ITEM', payload: item });
    try {
      await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({
          productId: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          sellerId: item.sellerId,
          quantity: 1,
        })
      });
    } catch {}
  };

  const removeFromCart = async (id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
    try {
      await fetch(`/api/cart/items/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { ...getAuthHeader() },
      });
    } catch {}
  };

  const updateQuantity = async (id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
    try {
      await fetch(`/api/cart/items/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ quantity })
      });
    } catch {}
  };

  const clearCart = async () => {
    dispatch({ type: 'CLEAR_CART' });
    try {
      await fetch('/api/cart', { method: 'DELETE', headers: { ...getAuthHeader() } });
    } catch {}
  };

  return (
    <CartContext.Provider value={{
      state,
      dispatch,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};