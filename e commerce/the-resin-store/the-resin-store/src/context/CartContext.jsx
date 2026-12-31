import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("resin-cart");

    return savedCart
      ? JSON.parse(savedCart)
      : [];
  });

  // ================= GET PRODUCT STOCK =================

  const getProductStock = (productId) => {
    const savedProducts = JSON.parse(
      localStorage.getItem("resin-products") || "[]"
    );

    const product = savedProducts.find(
      (item) =>
        String(item.id) === String(productId)
    );

    // Default products don't have stock restriction
    if (!product || product.stock === undefined) {
      return 99;
    }

    return Number(product.stock || 0);
  };

  // ================= ADD TO CART =================

  const addToCart = (product) => {
    setCart((currentCart) => {
      const availableStock = getProductStock(
        product.id
      );

      if (availableStock <= 0) {
        alert(
          "This product is currently out of stock."
        );

        return currentCart;
      }

      const existing = currentCart.find(
        (item) =>
          item.id === product.id &&
          item.selectedSize ===
            product.selectedSize &&
          item.selectedColor ===
            product.selectedColor
      );

      // ================= SAME PRODUCT =================

      if (existing) {
        const newQuantity =
          Number(existing.quantity || 0) +
          Number(product.quantity || 1);

        if (newQuantity > availableStock) {
          alert(
            `Only ${availableStock} item${
              availableStock > 1 ? "s" : ""
            } available in stock.`
          );

          return currentCart;
        }

        return currentCart.map((item) =>
          item.id === product.id &&
          item.selectedSize ===
            product.selectedSize &&
          item.selectedColor ===
            product.selectedColor
            ? {
                ...item,
                quantity: newQuantity,
              }
            : item
        );
      }

      // ================= NEW PRODUCT =================

      const requestedQuantity =
        Number(product.quantity || 1);

      if (requestedQuantity > availableStock) {
        alert(
          `Only ${availableStock} item${
            availableStock > 1 ? "s" : ""
          } available in stock.`
        );

        return currentCart;
      }

      return [
        ...currentCart,

        {
          ...product,
          quantity: requestedQuantity,
        },
      ];
    });
  };

  // ================= REMOVE =================

  const removeFromCart = (
    id,
    selectedSize = "",
    selectedColor = ""
  ) => {
    setCart((currentCart) =>
      currentCart.filter(
        (item) =>
          !(
            item.id === id &&
            item.selectedSize ===
              selectedSize &&
            item.selectedColor ===
              selectedColor
          )
      )
    );
  };

  // ================= INCREASE =================

  const increaseQuantity = (
    id,
    selectedSize = "",
    selectedColor = ""
  ) => {
    setCart((currentCart) => {
      const availableStock =
        getProductStock(id);

      return currentCart.map((item) => {
        const isMatchingProduct =
          item.id === id &&
          item.selectedSize ===
            selectedSize &&
          item.selectedColor ===
            selectedColor;

        if (!isMatchingProduct) {
          return item;
        }

        const currentQuantity =
          Number(item.quantity || 0);

        if (
          currentQuantity >=
          availableStock
        ) {
          alert(
            `Only ${availableStock} item${
              availableStock > 1 ? "s" : ""
            } available in stock.`
          );

          return item;
        }

        return {
          ...item,
          quantity:
            currentQuantity + 1,
        };
      });
    });
  };

  // ================= DECREASE =================

  const decreaseQuantity = (
    id,
    selectedSize = "",
    selectedColor = ""
  ) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id &&
          item.selectedSize ===
            selectedSize &&
          item.selectedColor ===
            selectedColor
            ? {
                ...item,
                quantity:
                  Number(
                    item.quantity || 0
                  ) - 1,
              }
            : item
        )
        .filter(
          (item) =>
            Number(item.quantity) > 0
        )
    );
  };

  // ================= CLEAR CART =================

  const clearCart = () => {
    setCart([]);
  };

  // ================= SAVE CART =================

  useEffect(() => {
    localStorage.setItem(
      "resin-cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  // ================= CART COUNT =================

  const cartCount = cart.reduce(
    (total, item) =>
      total +
      Number(item.quantity || 0),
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

export function useCart() {
  return useContext(CartContext);
} 