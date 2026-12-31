import { BrowserRouter, Routes, Route } from "react-router-dom";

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

import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import BackendSync from "./components/BackendSync";

function App() {
  return (
    <>
      <BackendSync />
    <WishlistProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/shop" element={<Shop />} />

            <Route path="/cart" element={<Cart />} />

            <Route
              path="/wishlist"
              element={<Wishlist />}
            />

            <Route
              path="/checkout"
              element={<Checkout />}
            />

            <Route
              path="/order-confirmation"
              element={<OrderConfirmation />}
            />

            <Route
              path="/orders"
              element={<Orders />}
            />

            <Route
              path="/custom-order"
              element={<CustomOrder />}
            />

            <Route
              path="/product/:id"
              element={<ProductDetails />}
            />

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            <Route
              path="/signup"
              element={<Signup />}
            />

            <Route
              path="/admin"
              element={<Admin />}
            />

            <Route
              path="/admin-login"
              element={<AdminLogin />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/custom-payment/:id"
              element={<CustomPayment />}
            />

            <Route
              path="/payment"
              element={<Payment />}
            />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </WishlistProvider>
    </>;
}

export default App;