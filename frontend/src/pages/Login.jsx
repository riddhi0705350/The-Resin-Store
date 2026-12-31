import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/hooks";
import { apiRequest } from "../utils/api";
import "../index.css";

function Login() {
  const navigate = useNavigate();
  const { login, loginAdmin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        auth: false,
        body: { email: email.trim().toLowerCase(), password },
      });

      if (data.user?.role === "admin") {
        loginAdmin(data.user, data.token);
        alert("Admin login successful! Opening Admin Panel ⚙️");
        navigate("/admin");
        return;
      }

      login(data.user, data.token);
      alert("Login successful! 🎉");
      navigate("/");
    } catch (err) {
      alert(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page trs-page-enter">
      <div className="auth-box trs-pop-in">
        <p className="section-small">RESINERA</p>
        <h1>Welcome Back ✨</h1>
        <p className="auth-subtitle">Login to continue shopping with us.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <p className="forgot-password">
            <Link to="/forgot-password">Forgot Password?</Link>
          </p>

          <button type="submit" className="auth-btn" disabled={submitting}>
            {submitting ? "Logging in..." : "Login →"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/signup">Create Account</Link>
        </p>

        <div className="admin-login-switch">
          <p>Store Administrator?</p>
          <button
            type="button"
            className="admin-switch-btn"
            onClick={() => navigate("/admin-login")}
          >
            ⚙️ Go to Admin Portal
          </button>
        </div>

        <Link to="/" className="auth-back">
          ← Back to Store
        </Link>
      </div>
    </div>
  );
}

export default Login;
