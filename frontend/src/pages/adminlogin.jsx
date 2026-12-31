import "../index.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/hooks";
import { apiRequest } from "../utils/api";

function AdminLogin() {
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      alert("Please enter admin email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/api/auth/admin-login", {
        method: "POST",
        auth: false,
        body: { email: email.trim().toLowerCase(), password },
      });
      loginAdmin(data.user, data.token);
      alert("Welcome to Admin Console! ⚙️");
      navigate("/admin", { replace: true });
    } catch (err) {
      alert(err.message || "Invalid admin email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-shell trs-page-enter">
      <div className="admin-login-card trs-pop-in">
        <div className="admin-login-badge">⚙️ ADMIN PORTAL</div>
        <h1>Resinera</h1>
        <p className="admin-login-subtitle">
          Dedicated store management console — completely separate from the
          customer storefront.
        </p>

        <form onSubmit={handleLogin} className="admin-login-form">
          <label>Admin Email</label>
          <input
            type="email"
            placeholder="admin@theresinstore.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />

          <label>Password</label>
          <div className="admin-password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="admin-eye-btn"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "🙈" : "👁"}
            </button>
          </div>

          <button type="submit" className="admin-primary-btn" disabled={submitting}>
            {submitting ? "Verifying…" : "Sign In to Admin Console →"}
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/login">Customer Login</Link>
          <span>•</span>
          <Link to="/">Storefront</Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
