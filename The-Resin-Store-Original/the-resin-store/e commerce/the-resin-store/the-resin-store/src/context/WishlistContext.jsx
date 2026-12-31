import { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(
      localStorage.getItem("resin-wishlist") || "[]"
    );
  });

  useEffect(() => {
    localStorage.setItem(
      "resin-wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  const addToWishlist = (product) => {
    const alreadyExists = wishlist.some(
      (item) => String(item.id) === String(product.id)
    );

    if (alreadyExists) {
      return false;
    }

    setWishlist((prev) => [
      ...prev,
      product,
    ]);

    return true;
  };

  const removeFromWishlist = (id) => {
    setWishlist((prev) =>
      prev.filter(
        (item) =>
          String(item.id) !== String(id)
      )
    );
  };

  const toggleWishlist = (product) => {
    const alreadyExists = wishlist.some(
      (item) =>
        String(item.id) === String(product.id)
    );

    if (alreadyExists) {
      removeFromWishlist(product.id);
      return false;
    }

    addToWishlist(product);
    return true;
  };

  const isInWishlist = (id) => {
    return wishlist.some(
      (item) =>
        String(item.id) === String(id)
    );
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}