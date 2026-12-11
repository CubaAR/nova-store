import { createContext, useContext, useEffect, useReducer } from 'react';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'nova_cart';

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeItemKey(id, color = '', storage = '') {
  return `${id}_${color || ''}_${storage || ''}`;
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity, color, storage } = action.payload;
      const key = makeItemKey(product.id, color, storage);
      const existing = state.find((item) => item.key === key);

      if (existing) {
        return state.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }

      return [
        ...state,
        {
          key,
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: Number(product.price),
          image_url: product.image_url,
          color: color || '',
          storage: storage || '',
          quantity,
        },
      ];
    }

    case 'UPDATE_QTY': {
      const { key, quantity } = action.payload;
      if (quantity <= 0) {
        return state.filter((item) => item.key !== key);
      }
      return state.map((item) => (item.key === key ? { ...item, quantity } : item));
    }

    case 'REMOVE_ITEM':
      return state.filter((item) => item.key !== action.payload);

    case 'CLEAR_CART':
      return [];

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], loadInitialCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantityOrOptions = {}, colorArg = '', storageArg = '') => {
    const isOptionsObj = quantityOrOptions !== null && typeof quantityOrOptions === 'object';
    const quantity = isOptionsObj
      ? Math.max(1, Number(quantityOrOptions.quantity ?? quantityOrOptions.qty ?? 1) || 1)
      : Math.max(1, Number(quantityOrOptions ?? 1) || 1);
    const color = isOptionsObj ? quantityOrOptions.color || '' : colorArg || '';
    const storage = isOptionsObj ? quantityOrOptions.storage || '' : storageArg || '';
    dispatch({ type: 'ADD_ITEM', payload: { product, quantity, color, storage } });
  };

  const updateQty = (key, quantity) => {
    dispatch({ type: 'UPDATE_QTY', payload: { key, quantity: Number(quantity) || 0 } });
  };

  const removeItem = (key) => {
    dispatch({ type: 'REMOVE_ITEM', payload: key });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, cartCount, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
