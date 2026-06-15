import { createContext, useContext, useState, ReactNode } from "react";
import { OrderItem, MenuItem } from "@workspace/api-client-react";

interface CartContextType {
  items: OrderItem[];
  addToCart: (item: MenuItem, quantity?: number) => void;
  removeFromCart: (menuItemId: number) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);

  const addToCart = (menuItem: MenuItem, quantity = 1) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find((i) => i.menuItemId === menuItem.id);
      if (existingItem) {
        return currentItems.map((i) =>
          i.menuItemId === menuItem.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [
        ...currentItems,
        {
          menuItemId: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          quantity,
        },
      ];
    });
  };

  const removeFromCart = (menuItemId: number) => {
    setItems((currentItems) => currentItems.filter((i) => i.menuItemId !== menuItemId));
  };

  const updateQuantity = (menuItemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(menuItemId);
      return;
    }
    setItems((currentItems) =>
      currentItems.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
