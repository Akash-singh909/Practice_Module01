import React, { useEffect, useState } from "react";
import "./events.css";
import ReactGA from "react-ga";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";

const BASE_SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = `${BASE_SERVER_URL.replace(/\/$/, "")}/api`;

const Events = () => {
  const [eventsData, setEventsData] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Hackathon Events";

    const controller = new AbortController();

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/events`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load event stages.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Something went wrong.");
        }

        const events = Array.isArray(result.data) ? result.data : [];

        setEventsData(events);
        setActiveIndex(0);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Events API Error:", err);
          setError("Event information could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => controller.abort();
  }, []);

  const handleStage = (index) => {
    setActiveIndex(index);

    try {
      ReactGA.event({
        category: "Hackathon Events",
        action: "Stage Selected",
        label: eventsData[index]?.title || `Stage ${index + 1}`,
      });
    } catch (error) {
      console.log("Analytics unavailable");
    }
  };

  const handleLinkClick = (url) => {
    if (!url) return;

    try {
      const parsedURL = new URL(url);

      if (!["https:", "http:"].includes(parsedURL.protocol)) {
        return;
      }

      window.open(parsedURL.href, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Invalid event URL:", error);
    }
  };

  const progressWidth =
    eventsData.length <= 1
      ? "100%"
      : `${(activeIndex / (eventsData.length - 1)) * 100}%`;

  const activeEvent = eventsData[activeIndex];

  const eventDetails = activeEvent
    ? Array.isArray(activeEvent.details)
      ? activeEvent.details
      : typeof activeEvent.details === "string"
        ? activeEvent.details.split("\n").filter(Boolean)
        : []
    : [];

  return (
    <PageWrapper className="pt-24 pb-12 flex flex-col items-center justify-start min-h-screen">
      <div className="w-full max-w-6xl mx-auto px-4 md:px-8 flex flex-col gap-12">
        {/* Heading */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <h1 className="text-4xl md:text-6xl text-[#ce4df0] font-['Outfit'] mb-4">
            HACKATHON JOURNEY
          </h1>

          <p className="text-[#a9e93f] text-lg md:text-xl font-['Outfit'] tracking-widest uppercase">
            // From Ideas to Innovation
          </p>

          <p className="text-white/60 mt-4 max-w-2xl mx-auto">
            Explore the different stages of CodeBug Hackathon and follow your
            journey throughout the event.
          </p>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="text-center text-[#a9e93f] animate-pulse py-16">
            Loading hackathon events...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center text-red-400 py-16">{error}</div>
        )}

        {/* Empty */}
        {!loading && !error && eventsData.length === 0 && (
          <div className="text-center text-white/60 py-16">
            Event schedule will be announced soon.
          </div>
        )}

        {!loading && !error && eventsData.length > 0 && (
          <>
            {/* Stage Navigation */}
            <div className="w-full max-w-4xl mx-auto">
              <div className="flex flex-wrap justify-between gap-2 mb-5 relative z-10">
                {eventsData.map((event, index) => (
                  <motion.button
                    key={event._id || index}
                    onClick={() => handleStage(index)}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    className={`font-['Outfit'] text-xs md:text-sm px-3 py-2 rounded border transition-all duration-300 ${
                      activeIndex === index
                        ? "text-[#a9e93f] border-[#a9e93f] bg-[#a9e93f]/10"
                        : "text-white/60 border-white/20 hover:text-white"
                    }`}
                  >
                    Stage {index + 1}
                  </motion.button>
                ))}
              </div>

              {/* Progress Bar */}
              <div className="h-2 bg-white/10 rounded-full overflow-hidden ring-1 ring-[#5c6eea]/30">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#5c6eea] to-[#ce4df0]"
                  animate={{ width: progressWidth }}
                  transition={{ duration: 0.5 }}
                />
              </div>

              <p className="text-center text-white/50 text-sm mt-3">
                Stage {activeIndex + 1} of {eventsData.length}
              </p>
            </div>

            {/* Active Stage Card */}
            <div className="w-full min-h-[350px]">
              <AnimatePresence mode="wait">
                {activeEvent && (
                  <motion.div
                    key={activeEvent._id || activeIndex}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.35 }}
                    className="w-full bg-[#0b0b1e]/90 border-2 border-[#5c6eea] shadow-[5px_5px_0_#ce4df0] p-6 md:p-12 relative overflow-hidden"
                  >
                    {/* Decorative Corners */}
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#ce4df0]" />

                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#ce4df0]" />

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
                      <div>
                        <p className="text-[#ce4df0] font-['Outfit'] tracking-widest mb-2">
                          HACKATHON STAGE {activeIndex + 1}
                        </p>

                        <h2 className="text-3xl md:text-4xl text-[#a9e93f] font-['Outfit']">
                          {activeEvent.title}
                        </h2>
                      </div>

                      {activeEvent.url && (
                        <button
                          onClick={() => handleLinkClick(activeEvent.url)}
                          className="bg-[#ce4df0] text-white font-['Outfit'] px-5 py-3 border-2 border-white shadow-[3px_3px_0_#fff] hover:bg-[#a9e93f] hover:text-black transition-colors"
                        >
                          OPEN RESOURCE ↗
                        </button>
                      )}
                    </div>

                    <div className="space-y-5">
                      {eventDetails.map((detail, index) => (
                        <div
                          key={index}
                          className="flex gap-4 text-white/90 font-['Outfit'] text-base md:text-xl leading-relaxed"
                        >
                          <span className="text-[#ce4df0] mt-1">✦</span>

                          <p>{detail}</p>
                        </div>
                      ))}
                    </div>

                    {/* Previous / Next */}
                    <div className="flex justify-between mt-12 pt-6 border-t border-white/10">
                      <button
                        disabled={activeIndex === 0}
                        onClick={() => handleStage(activeIndex - 1)}
                        className="px-4 py-2 border border-[#5c6eea] text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#5c6eea]/20"
                      >
                        ← Previous
                      </button>

                      <button
                        disabled={activeIndex === eventsData.length - 1}
                        onClick={() => handleStage(activeIndex + 1)}
                        className="px-4 py-2 border border-[#ce4df0] text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#ce4df0]/20"
                      >
                        Next →
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
};

export default Events;
