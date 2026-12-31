import { useEffect, useState, useCallback } from "react";
import { WishlistContext } from "./contexts";
import { safeReadJSON, safeWriteJSON } from "../utils/storage";

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() => {
    const saved = safeReadJSON("resin-wishlist", []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    safeWriteJSON("resin-wishlist", wishlist);
  }, [wishlist]);

  const addToWishlist = useCallback(
    (product) => {
      const exists = wishlist.some(
        (item) => String(item.id) === String(product.id)
      );
      if (exists) return false;
      setWishlist((prev) => [...prev, product]);
      return true;
    },
    [wishlist]
  );

  const removeFromWishlist = useCallback((id) => {
    setWishlist((prev) =>
      prev.filter((item) => String(item.id) !== String(id))
    );
  }, []);

  const toggleWishlist = useCallback(
    (product) => {
      const exists = wishlist.some(
        (item) => String(item.id) === String(product.id)
      );
      if (exists) {
        setWishlist((prev) =>
          prev.filter((item) => String(item.id) !== String(product.id))
        );
        return false;
      }
      setWishlist((prev) => [...prev, product]);
      return true;
    },
    [wishlist]
  );

  const isInWishlist = useCallback(
    (id) => wishlist.some((item) => String(item.id) === String(id)),
    [wishlist]
  );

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
