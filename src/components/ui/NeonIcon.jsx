import React from "react";

const iconPaths = {
  rocket: (
    <>
      <path d="M12 15c3-2 5-6 5-11-5 0-9 2-11 5l-2 4 4 4 4-2Z" />
      <path d="m9 15-1 5-3-3 4-2Z" />
      <path d="m15 9 5-1-3-3-2 4Z" />
      <circle cx="13" cy="8" r="1.5" />
      <path d="M5 13 3 15M9 19l-2 2" />
    </>
  ),
  landmark: (
    <>
      <path d="m3 9 9-6 9 6H3Z" />
      <path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18M2 18h20" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20v-1a6 6 0 0 1 12 0v1H3Z" />
      <path d="M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1h-3" />
    </>
  ),
  laptop: (
    <>
      <rect x="4" y="4" width="16" height="12" rx="1.5" />
      <path d="M2 20h20l-2-4H4l-2 4Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v5M8 21h8M9 18h6" />
    </>
  ),
  handshake: (
    <>
      <path d="m3 12 4-4 4 1 2-1 4 2 4-2 2 3-5 6-3-1-3 1-5-3-2-2Z" />
      <path d="m7 8 3-3 4 1 2 2M9 14l3 2 3-2M12 11l3 2" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <path d="M9 5V3h6v2M8 11h8M8 15h8M8 18h5" />
    </>
  ),
  lightbulb: (
    <>
      <path d="M9 18h6M10 21h4M8 14a7 7 0 1 1 8 0c-1 1-1 2-1 4h-6c0-2 0-3-1-4Z" />
      <path d="M12 7v5M10 9h4" />
    </>
  ),
};

const NeonIcon = ({ name = "sparkles", size = 32, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {iconPaths[name] || iconPaths.sparkles}
    </svg>
  );
};

export default NeonIcon;
