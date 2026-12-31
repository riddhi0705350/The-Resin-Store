import { useEffect, useState } from "react";

const BRAND_LETTERS = "Resinera".split("");
const STORAGE_KEY = "resinera-intro-seen";

const PARTICLES = [
  { left: "12%", top: "24%", size: 12, delay: "0s", dur: "4.6s" },
  { left: "24%", top: "72%", size: 16, delay: "0.4s", dur: "5.2s" },
  { left: "38%", top: "18%", size: 9, delay: "0.8s", dur: "4.1s" },
  { left: "62%", top: "20%", size: 14, delay: "0.2s", dur: "5s" },
  { left: "78%", top: "30%", size: 10, delay: "1s", dur: "4.4s" },
  { left: "84%", top: "68%", size: 18, delay: "0.6s", dur: "5.6s" },
  { left: "50%", top: "82%", size: 11, delay: "0.3s", dur: "4.8s" },
  { left: "16%", top: "52%", size: 8, delay: "0.9s", dur: "4.2s" },
];

function IntroSplash() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const fadeTimer = setTimeout(() => {
      setLeaving(true);
    }, 2050);

    const hideTimer = setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }, 2650);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [visible]);

  const handleSkip = () => {
    setLeaving(true);
    setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }, 320);
  };

  if (!visible) return null;

  return (
    <div
      className={`resinera-splash ${leaving ? "leaving" : ""}`}
      onClick={handleSkip}
      role="presentation"
    >
      <div className="splash-orb splash-orb-one" />
      <div className="splash-orb splash-orb-two" />

      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="splash-particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
        />
      ))}

      <div className="splash-center">
        <div className="splash-emblem">
          <span>R</span>
        </div>

        <h1 className="splash-wordmark" aria-label="Resinera">
          {BRAND_LETTERS.map((ch, idx) => (
            <span
              key={idx}
              style={{ animationDelay: `${0.18 + idx * 0.08}s` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        <p className="splash-tagline">Handcrafted Resin Art • Personalized Gifts</p>

        <div className="splash-progress">
          <div className="splash-progress-fill" />
        </div>

        <small className="splash-skip">Tap anywhere to enter</small>
      </div>
    </div>
  );
}

export default IntroSplash;
