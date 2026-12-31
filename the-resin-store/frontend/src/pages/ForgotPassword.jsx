import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../index.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleResetPassword = (e) => {
    e.preventDefault();

    if (
      !email.trim() ||
      !newPassword.trim() ||
      !confirmPassword.trim()
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    const users = JSON.parse(
      localStorage.getItem("resin-users") || "[]"
    );

    const userIndex = users.findIndex(
      (user) =>
        user.email?.toLowerCase() ===
        email.trim().toLowerCase()
    );

    if (userIndex === -1) {
      alert("No account found with this email.");
      return;
    }

    users[userIndex] = {
      ...users[userIndex],
      password: newPassword,
    };

    localStorage.setItem(
      "resin-users",
      JSON.stringify(users)
    );

    alert(
      "Password reset successfully! 🎉 Please login with your new password."
    );

    navigate("/login");
  };

  return (
    <div className="auth-page">

      <div className="auth-box">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Reset Password 🔐
        </h1>

        <p className="auth-subtitle">
          Enter your email and create a new password.
        </p>

        <form onSubmit={handleResetPassword}>

          <label>
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <label>
            New Password
          </label>

          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
          />

          <label>
            Confirm New Password
          </label>

          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          <button
            type="submit"
            className="auth-btn"
          >
            Reset Password →
          </button>

        </form>

        <p className="auth-switch">
          Remember your password?{" "}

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

export default ForgotPassword;