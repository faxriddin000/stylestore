import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem } from '../types';

interface CartContextType {
  cart: CartItem[];
  selectedBranchId: string;
  setSelectedBranchId: (branchId: string) => void;
  addToCart: (item: CartItem) => { success: boolean; message?: string };
  removeFromCart: (productId: string, color: string, size: string) => void;
  updateQuantity: (productId: string, color: string, size: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('stylestore_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedBranchId, setSelectedBranchId] = useState<string>(() => {
    return localStorage.getItem('stylestore_branch') || '';
  });

  useEffect(() => {
    localStorage.setItem('stylestore_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (selectedBranchId) {
      localStorage.setItem('stylestore_branch', selectedBranchId);
    }
  }, [selectedBranchId]);

  const addToCart = (newItem: CartItem) => {
    // If cart has items for a different branch, warn or update
    if (cart.length > 0 && cart[0].branchId !== newItem.branchId) {
      // Optional: switch branch or notify
    }

    let message = 'Added to bag';
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (i) =>
          i.productId === newItem.productId &&
          i.color.toLowerCase() === newItem.color.toLowerCase() &&
          i.size.toLowerCase() === newItem.size.toLowerCase() &&
          i.branchId === newItem.branchId
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + newItem.quantity;
        if (newQty > newItem.maxStock) {
          updated[existingIndex].quantity = newItem.maxStock;
          message = `Reached maximum available stock (${newItem.maxStock} items)`;
        } else {
          updated[existingIndex].quantity = newQty;
        }
        return updated;
      } else {
        const qty = Math.min(newItem.quantity, newItem.maxStock);
        return [...prev, { ...newItem, quantity: qty }];
      }
    });

    if (!selectedBranchId) {
      setSelectedBranchId(newItem.branchId);
    }

    return { success: true, message };
  };

  const removeFromCart = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            i.color.toLowerCase() === color.toLowerCase() &&
            i.size.toLowerCase() === size.toLowerCase()
          )
      )
    );
  };

  const updateQuantity = (
    productId: string,
    color: string,
    size: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, color, size);
      return;
    }

    setCart((prev) =>
      prev.map((i) => {
        if (
          i.productId === productId &&
          i.color.toLowerCase() === color.toLowerCase() &&
          i.size.toLowerCase() === size.toLowerCase()
        ) {
          const clamped = Math.min(quantity, i.maxStock || 99);
          return { ...i, quantity: clamped };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('stylestore_cart');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        selectedBranchId,
        setSelectedBranchId,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
      }}
    >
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
