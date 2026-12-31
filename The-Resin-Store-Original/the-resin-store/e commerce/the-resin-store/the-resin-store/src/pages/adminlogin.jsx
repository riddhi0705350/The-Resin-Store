import "../index.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    const adminEmail = "admin@theresinstore.com";
    const adminPassword = "admin123";

    if (
      email.trim().toLowerCase() === adminEmail &&
      password === adminPassword
    ) {
      const adminUser = {
        name: "Admin",
        email: adminEmail,
        role: "admin",
      };

      // Admin ko logged in save karega
      localStorage.setItem(
        "resin-current-user",
        JSON.stringify(adminUser)
      );

      localStorage.setItem(
        "resin-admin-logged-in",
        "true"
      );

      alert("Admin login successful! 🎉");

      navigate("/admin");
    } else {
      alert("Invalid admin email or password.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">

        <p className="section-small">
          THE RESIN STORE
        </p>

        <h1>
          Admin Login ⚙️
        </h1>

        <p className="auth-subtitle">
          Login to manage products and customer orders.
        </p>

        <form onSubmit={handleLogin}>

          <label>
            Admin Email
          </label>

          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>
            Password
          </label>

          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="auth-btn"
          >
            Login as Admin →
          </button>

        </form>

        <p className="auth-switch">
          Customer?{" "}
          <Link to="/login">
            Customer Login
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

export default AdminLogin;