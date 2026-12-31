import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../index.css";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.mobile.trim() ||
      !form.password.trim() ||
      !form.confirmPassword.trim()
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (!/^\d{10}$/.test(form.mobile)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (form.password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8000/api/state"
      );

      if (!response.ok) {
        throw new Error("Unable to connect to backend.");
      }

      const data = await response.json();

      const users = Array.isArray(data["resin-users"])
        ? data["resin-users"]
        : [];

      const existingUser = users.find(
        (user) =>
          user.email?.toLowerCase() ===
          form.email.trim().toLowerCase()
      );

      if (existingUser) {
        alert("An account with this email already exists.");
        return;
      }

      const ADMIN_EMAIL = "admin@theresinstore.com";

      const isAdmin =
        form.email.trim().toLowerCase() === ADMIN_EMAIL;

      const newUser = {
        id: (isAdmin ? "ADMIN-" : "USER-") + Date.now(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile.trim(),
        password: form.password,
        role: isAdmin ? "admin" : "customer",
      };

      const updatedUsers = [
        ...users,
        newUser,
      ];

      const saveResponse = await fetch(
        "http://localhost:8000/api/state",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            "resin-users": updatedUsers,
          }),
        }
      );

      if (!saveResponse.ok) {
        throw new Error("Unable to save user.");
      }

      alert(
        isAdmin
          ? "Admin account created successfully! 🔐"
          : "Account created successfully! 🎉"
      );

      navigate("/login");
    } catch (error) {
      console.error("Signup Error:", error);

      alert(
        "Unable to connect to server. Please make sure backend is running."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Create Account ✨
        </h1>

        <p className="auth-subtitle">
          Create your account and start shopping.
        </p>

        <form onSubmit={handleSignup}>

          {/* FULL NAME */}

          <label>
            Full Name
          </label>

          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
          />

          {/* EMAIL */}

          <label>
            Email Address
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
          />

          {/* MOBILE */}

          <label>
            Mobile Number
          </label>

          <input
            type="tel"
            name="mobile"
            placeholder="10-digit mobile number"
            maxLength="10"
            value={form.mobile}
            onChange={handleChange}
          />

          {/* PASSWORD */}

          <label>
            Password
          </label>

          <input
            type="password"
            name="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={handleChange}
          />

          {/* CONFIRM PASSWORD */}

          <label>
            Confirm Password
          </label>

          <input
            type="password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={handleChange}
          />

          {/* BUTTON */}

          <button
            type="submit"
            className="auth-btn"
          >
            Create Account →
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?{" "}

          <Link to="/login">
            Login
          </Link>
        </p>

        <Link
          to="/"
          className="auth-back"
        >
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Signup;