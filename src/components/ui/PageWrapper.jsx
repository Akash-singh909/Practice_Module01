import { lazy, Suspense, useEffect, useState } from "react";
import "./PageWrapper.css";

// Load PixelSnow only when it is actually needed
const PixelSnow = lazy(() => import("./PixelSnow.jsx"));

const PageWrapper = ({ children, className = "" }) => {
  const [enablePixelSnow, setEnablePixelSnow] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    const updatePixelSnow = () => {
      setEnablePixelSnow(mediaQuery.matches);
    };

    updatePixelSnow();

    mediaQuery.addEventListener("change", updatePixelSnow);

    return () => {
      mediaQuery.removeEventListener("change", updatePixelSnow);
    };
  }, []);

  return (
    <div
      className={`page-wrapper relative overflow-hidden min-h-screen bg-[#030402] text-white ${className}`}
    >
      {/* Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {enablePixelSnow && (
          <Suspense fallback={null}>
            <PixelSnow color="#5c6eea" />
          </Suspense>
        )}
      </div>

      {/* Content Layer */}
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
};

export default PageWrapper;
