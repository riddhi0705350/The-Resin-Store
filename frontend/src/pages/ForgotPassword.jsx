import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";
import "../index.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [demoNotice, setDemoNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      alert("Please enter your registered email.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        auth: false,
        body: { email: email.trim().toLowerCase() },
      });

      if (data.demoResetToken) {
        setToken(data.demoResetToken);
        setDemoNotice(`Dev mode reset token generated: ${data.demoResetToken}`);
      } else {
        setDemoNotice("Check your email for your reset token.");
      }

      setStep(2);
      alert("Reset token generated! Please set your new password.");
    } catch (err) {
      alert(err.message || "No account found with this email.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!token.trim() || !newPassword.trim() || !confirmPassword.trim()) {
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

    setSubmitting(true);
    try {
      await apiRequest("/api/auth/reset-password", {
        method: "POST",
        auth: false,
        body: {
          email: email.trim().toLowerCase(),
          token: token.trim(),
          newPassword,
        },
      });
      alert("Password reset successfully! 🎉 Please login.");
      navigate("/login");
    } catch (err) {
      alert(err.message || "Invalid or expired reset token.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <p className="section-small">RESINERA</p>
        <h1>Reset Password 🔐</h1>
        <p className="auth-subtitle">
          {step === 1
            ? "Enter your registered email to receive a secure reset token."
            : "Enter your reset token and choose a new password."}
        </p>

        {step === 1 ? (
          <form onSubmit={handleRequestToken}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="auth-btn" disabled={submitting}>
              {submitting ? "Generating..." : "Send Reset Token →"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            {demoNotice && (
              <p
                style={{
                  fontSize: "12px",
                  padding: "10px",
                  borderRadius: "10px",
                  background: "#f7eceb",
                  color: "#70434d",
                  wordBreak: "break-all",
                  marginBottom: "12px",
                }}
              >
                {demoNotice}
              </p>
            )}

            <label>Reset Token</label>
            <input
              type="text"
              placeholder="Enter reset token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />

            <label>New Password</label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <label>Confirm New Password</label>
            <input
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button type="submit" className="auth-btn" disabled={submitting}>
              {submitting ? "Resetting..." : "Reset Password →"}
            </button>
          </form>
        )}

        <p className="auth-switch">
          Remember your password? <Link to="/login">Login</Link>
        </p>
        <Link to="/" className="auth-back">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

export default ForgotPassword;
