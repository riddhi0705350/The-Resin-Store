import { WHATSAPP_DISPLAY, buildWhatsAppUrl } from "../utils/whatsapp";

function WhatsAppButton() {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-fab"
      aria-label="Chat on WhatsApp with Resinera"
      title={`Chat on WhatsApp (${WHATSAPP_DISPLAY})`}
    >
      <span className="wa-fab-ring" />
      <svg
        viewBox="0 0 32 32"
        width="24"
        height="24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.04 3C8.84 3 3 8.83 3 16.03c0 2.54.73 5 2.11 7.12L3.5 29l6.02-1.57a13 13 0 0 0 6.52 1.75h.01C23.24 29.18 29 23.35 29 16.15 29 8.95 23.24 3 16.04 3zm0 23.95h-.01a10.9 10.9 0 0 1-5.55-1.52l-.4-.24-3.57.93.95-3.48-.26-.41a10.87 10.87 0 0 1-1.67-5.82c0-6.01 4.89-10.9 10.9-10.9 2.91 0 5.65 1.13 7.71 3.19a10.82 10.82 0 0 1 3.19 7.71c0 6.02-4.89 10.9-10.9 10.9zm5.98-8.16c-.33-.16-1.94-.96-2.24-1.07-.3-.11-.52-.16-.74.16-.22.33-.85 1.07-1.04 1.29-.19.22-.38.25-.71.08-.33-.16-1.39-.51-2.64-1.63-.98-.87-1.64-1.95-1.83-2.28-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.15 1.12-1.15 2.74s1.18 3.18 1.34 3.4c.16.22 2.32 3.54 5.61 4.96.78.34 1.39.54 1.87.69.79.25 1.5.21 2.07.13.63-.09 1.94-.79 2.21-1.56.27-.77.27-1.42.19-1.56-.08-.14-.3-.22-.63-.38z" />
      </svg>
      <span className="wa-fab-label">WhatsApp</span>
    </a>
  );
}

export default WhatsAppButton;
