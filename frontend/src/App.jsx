import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Checkout from "./pages/checkout";
import OrderConfirmation from "./pages/orderconfirmation";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Admin from "./pages/Admin";
import ProductDetails from "./pages/ProductDetails";
import AdminLogin from "./pages/adminlogin";
import Wishlist from "./pages/Wishlist";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import CustomOrder from "./pages/CustomOrder";
import CustomPayment from "./pages/CustomPayment";
import Payment from "./pages/Payment";
import ReturnGiftBuilder from "./pages/ReturnGiftBuilder";
import AiAssistant from "./components/AiAssistant";
import WhatsAppButton from "./components/WhatsAppButton";
import IntroSplash from "./components/IntroSplash";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";

function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      {!isAdminRoute && <IntroSplash />}

      <div className="trs-page-enter" key={location.pathname}>
        <Routes>
          {/* Customer Storefront Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/custom-order" element={<CustomOrder />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/custom-payment/:id" element={<CustomPayment />} />
          <Route path="/return-gift-builder" element={<ReturnGiftBuilder />} />
          <Route path="/payment" element={<Payment />} />

          {/* Dedicated Admin Portal Routes (Completely Separate) */}
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>

      {/* Storefront Floating Helpers ONLY — never inside Admin */}
      {!isAdminRoute && (
        <>
          <WhatsAppButton />
          <AiAssistant />
        </>
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;
