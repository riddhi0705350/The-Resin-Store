import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../index.css";

function Profile() {
  const navigate = useNavigate();

  const currentUser = JSON.parse(
    localStorage.getItem("resin-current-user") || "null"
  );

  const [name, setName] = useState(
    currentUser?.name || ""
  );

  const [mobile, setMobile] = useState(
    currentUser?.mobile || ""
  );

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const handleSave = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter your name.");
      return;
    }

    if (
      mobile &&
      !/^\d{10}$/.test(mobile)
    ) {
      alert("Please enter a valid 10 digit mobile number.");
      return;
    }

    const updatedUser = {
      ...currentUser,
      name: name.trim(),
      mobile: mobile.trim(),
    };

    // Update current logged in user
    localStorage.setItem(
      "resin-current-user",
      JSON.stringify(updatedUser)
    );

    // Update user in users list
    const users = JSON.parse(
      localStorage.getItem("resin-users") || "[]"
    );

    const updatedUsers = users.map((user) =>
      user.email?.toLowerCase() ===
      currentUser.email?.toLowerCase()
        ? updatedUser
        : user
    );

    localStorage.setItem(
      "resin-users",
      JSON.stringify(updatedUsers)
    );

    alert("Profile updated successfully! ✨");
  };

  const handleLogout = () => {
    localStorage.removeItem("resin-current-user");

    alert("Logged out successfully.");

    navigate("/login");
  };

  return (
    <div className="profile-page">

      <Navbar />

      <div className="profile-container">

        <div className="profile-header">

          <div className="profile-avatar">
            {name
              ? name.charAt(0).toUpperCase()
              : "👤"}
          </div>

          <div>

            <p className="section-small">
              MY ACCOUNT
            </p>

            <h1>
              Welcome, {name || "Customer"} 👋
            </h1>

            <p>
              Manage your account details here.
            </p>

          </div>

        </div>


        <div className="profile-card">

          <h2>
            👤 Personal Information
          </h2>

          <form onSubmit={handleSave}>

            <label>
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              placeholder="Enter your name"
            />


            <label>
              Email Address
            </label>

            <input
              type="email"
              value={currentUser.email || ""}
              disabled
            />

            <small>
              Email address cannot be changed.
            </small>


            <label>
              Mobile Number
            </label>

            <input
              type="tel"
              value={mobile}
              onChange={(e) =>
                setMobile(
                  e.target.value.replace(/\D/g, "")
                )
              }
              placeholder="Enter mobile number"
              maxLength="10"
            />


            <button
              type="submit"
              className="auth-btn"
            >
              Save Changes ✓
            </button>

          </form>

        </div>


        <div className="profile-actions">

          <Link
            to="/orders"
            className="profile-orders-btn"
          >
            📦 View My Orders
          </Link>

          <button
            type="button"
            className="profile-logout-btn"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>

        </div>

      </div>

    </div>
  );
}

export default Profile;