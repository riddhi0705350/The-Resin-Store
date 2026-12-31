import { useContext } from "react";
import { AuthContext, CartContext, WishlistContext } from "./contexts";

export function useAuth() {
  return useContext(AuthContext);
}

export function useCart() {
  return useContext(CartContext);
}

export function useWishlist() {
  return useContext(WishlistContext);
}
