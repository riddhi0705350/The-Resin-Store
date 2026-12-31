import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../index.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password.");
      return;
    }

    const users = JSON.parse(
      localStorage.getItem("resin-users") || "[]"
    );

    const user = users.find(
      (item) =>
        item.email?.toLowerCase() ===
          email.toLowerCase() &&
        item.password === password
    );

    if (!user) {
      alert("Invalid email or password.");
      return;
    }

    localStorage.setItem(
      "resin-current-user",
      JSON.stringify(user)
    );

    alert("Login successful! 🎉");
    navigate("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-box">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Welcome Back ✨
        </h1>

        <p className="auth-subtitle">
          Login to continue shopping with us.
        </p>

        <form onSubmit={handleLogin}>

          <label>
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>
            Password
          </label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
<p className="forgot-password">
  <Link to="/forgot-password">
    Forgot Password?
  </Link>
</p>
          <button
            type="submit"
            className="auth-btn"
          >
            Login →
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/signup">
            Create Account
          </Link>
        </p>

        {/* ADMIN LOGIN */}

        <div className="admin-login-switch">

          <p>
            Are you the store administrator?
          </p>

          <button
            type="button"
            className="admin-switch-btn"
            onClick={() => navigate("/admin-login")}
          >
            ⚙️ Login as Admin
          </button>

        </div>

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

export default Login;