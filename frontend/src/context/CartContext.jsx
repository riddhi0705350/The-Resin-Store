import { useState, useEffect, useCallback } from "react";
import { CartContext } from "./contexts";
import { safeReadJSON, safeWriteJSON } from "../utils/storage";
import { getCartItemKey, normalizeVariant } from "../utils/pricing";

function getProductStock(productId) {
  const savedProducts = safeReadJSON("resin-products", []);
  const product = Array.isArray(savedProducts)
    ? savedProducts.find((item) => String(item.id) === String(productId))
    : null;

  if (!product || product.stock === undefined || product.stock === null) {
    return 999;
  }
  return Math.max(0, Number(product.stock || 0));
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const saved = safeReadJSON("resin-cart", []);
    if (!Array.isArray(saved)) return [];
    return saved.map((item) => ({
      ...item,
      selectedSize: normalizeVariant(item.selectedSize),
      selectedColor: normalizeVariant(item.selectedColor),
      quantity: Math.max(1, Number(item.quantity || 1)),
    }));
  });

  useEffect(() => {
    safeWriteJSON("resin-cart", cart);
  }, [cart]);

  const addToCart = useCallback(
    (product) => {
      const normalizedItem = {
        ...product,
        selectedSize: normalizeVariant(product.selectedSize),
        selectedColor: normalizeVariant(product.selectedColor),
        quantity: Math.max(1, Number(product.quantity || 1)),
      };

      const availableStock = getProductStock(normalizedItem.id);
      if (availableStock <= 0) {
        alert("This product is currently out of stock.");
        return false;
      }

      const targetKey = getCartItemKey(normalizedItem);
      const existing = cart.find((item) => getCartItemKey(item) === targetKey);
      const requestedTotal =
        (existing ? Number(existing.quantity || 0) : 0) + normalizedItem.quantity;

      if (requestedTotal > availableStock) {
        alert(
          `Only ${availableStock} item${availableStock > 1 ? "s" : ""} available in stock.`
        );
        return false;
      }

      setCart((currentCart) => {
        const match = currentCart.find(
          (item) => getCartItemKey(item) === targetKey
        );
        if (match) {
          return currentCart.map((item) =>
            getCartItemKey(item) === targetKey
              ? {
                  ...item,
                  price: normalizedItem.price ?? item.price,
                  quantity: Math.min(
                    availableStock,
                    Number(item.quantity || 0) + normalizedItem.quantity
                  ),
                }
              : item
          );
        }
        return [...currentCart, normalizedItem];
      });

      return true;
    },
    [cart]
  );

  const removeFromCart = useCallback((id, selectedSize = "", selectedColor = "") => {
    const targetKey = getCartItemKey({ id, selectedSize, selectedColor });
    setCart((currentCart) =>
      currentCart.filter((item) => getCartItemKey(item) !== targetKey)
    );
  }, []);

  const increaseQuantity = useCallback(
    (id, selectedSize = "", selectedColor = "") => {
      const targetKey = getCartItemKey({ id, selectedSize, selectedColor });
      const availableStock = getProductStock(id);
      const currentItem = cart.find((item) => getCartItemKey(item) === targetKey);

      if (currentItem && Number(currentItem.quantity || 0) >= availableStock) {
        alert(
          `Only ${availableStock} item${availableStock > 1 ? "s" : ""} available in stock.`
        );
        return;
      }

      setCart((currentCart) =>
        currentCart.map((item) => {
          if (getCartItemKey(item) !== targetKey) return item;
          const nextQty = Number(item.quantity || 0) + 1;
          return nextQty > availableStock ? item : { ...item, quantity: nextQty };
        })
      );
    },
    [cart]
  );

  const decreaseQuantity = useCallback((id, selectedSize = "", selectedColor = "") => {
    const targetKey = getCartItemKey({ id, selectedSize, selectedColor });
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          getCartItemKey(item) === targetKey
            ? { ...item, quantity: Number(item.quantity || 0) - 1 }
            : item
        )
        .filter((item) => Number(item.quantity) > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
