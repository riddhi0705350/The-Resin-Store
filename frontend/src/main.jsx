import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./ui-polish.css";
import "./ai-assistant.css";
import "./admin-console.css";
import "./animations.css";
import "./features.css";
import App from "./App.jsx";

/* ===== TOAST CSS ===== */
const toastStyle = document.createElement("style");

toastStyle.textContent = `
#resin-global-toast {
  position: fixed !important;
  left: 50vw !important;
  right: auto !important;
  bottom: 25px !important;
  top: auto !important;
  width: max-content !important;
  min-width: 240px;
  max-width: 90vw !important;
  transform: translateX(-50%) !important;
  z-index: 999999999 !important;
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  background: #ffffff !important;
  color: #33282a !important;
  padding: 11px 16px !important;
  border-radius: 12px !important;
  border: 1px solid #eadedf !important;
  box-shadow: 0 12px 30px rgba(70, 40, 45, 0.2) !important;
  font-family: Inter, Arial, sans-serif !important;
  font-size: 14px !important;
  animation: resinToastIn 0.28s ease-out;
}

.resin-global-toast-icon {
  width: 24px;
  height: 24px;
  min-width: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #8f5963;
  color: #ffffff;
  border-radius: 50%;
  font-weight: bold;
  font-size: 12px;
}

.resin-global-toast-text {
  flex: 1;
}

.resin-global-toast-close {
  border: none;
  background: transparent;
  color: #888;
  font-size: 18px;
  cursor: pointer;
  padding: 0 2px;
}

.resin-global-toast-close:hover {
  color: #33282a;
}

.resin-global-toast-hide {
  animation: resinToastOut 0.25s ease-in forwards;
}

@keyframes resinToastIn {
  from {
    opacity: 0;
    transform: translate(-50%, 24px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}

@keyframes resinToastOut {
  from {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  to {
    opacity: 0;
    transform: translate(-50%, 24px);
  }
}
`;

document.head.appendChild(toastStyle);

/* ===== SHOW TOAST ===== */
let toastTimer;

function showToast(message) {
  const oldToast = document.getElementById("resin-global-toast");
  if (oldToast) oldToast.remove();

  const toast = document.createElement("div");
  toast.id = "resin-global-toast";

  const icon = document.createElement("span");
  icon.className = "resin-global-toast-icon";
  icon.textContent = "✓";

  const text = document.createElement("span");
  text.className = "resin-global-toast-text";
  text.textContent = String(message);

  const close = document.createElement("button");
  close.className = "resin-global-toast-close";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close notification");

  toast.appendChild(icon);
  toast.appendChild(text);
  toast.appendChild(close);
  document.body.appendChild(toast);

  clearTimeout(toastTimer);

  const dismiss = () => {
    toast.classList.add("resin-global-toast-hide");
    setTimeout(() => toast.remove(), 260);
  };

  toastTimer = setTimeout(dismiss, 2600);
  close.onclick = () => {
    clearTimeout(toastTimer);
    dismiss();
  };
}

/* ===== REPLACE BROWSER ALERT ===== */
window.alert = function (message) {
  showToast(message);
};

/* ===== REACT APP ===== */
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
