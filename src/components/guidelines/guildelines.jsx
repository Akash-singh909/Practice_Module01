import React, { useEffect, useState } from "react";
import "./guidelines.css";
import { motion } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import NeonIcon from "../ui/NeonIcon";

const BASE_SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = `${BASE_SERVER_URL.replace(/\/$/, "")}/api`;

const GUIDELINE_ICONS = [
  "users",
  "laptop",
  "clock",
  "trophy",
  "handshake",
  "clipboard",
  "rocket",
  "lightbulb",
  "landmark",
  "sparkles",
  "pin",
];

const getGuidelineIcon = (index) => {
  return GUIDELINE_ICONS[index % GUIDELINE_ICONS.length];
};

const Guidelines = () => {
  const [guidelinesData, setGuidelinesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Hackathon Guidelines";

    const controller = new AbortController();

    const fetchGuidelines = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/guidelines`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load guidelines.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Something went wrong.");
        }

        setGuidelinesData(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Guidelines API Error:", err);
          setError("Guidelines could not be loaded. Please try again later.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchGuidelines();

    return () => controller.abort();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 },
    },
  };

  const cardVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 50, damping: 15 },
    },
  };

  return (
    <PageWrapper className="pt-24 pb-12 min-h-screen">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8">
        {/* Page Heading */}
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <h1 className="text-4xl md:text-6xl text-[#ce4df0] font-['Outfit'] mb-4">
            HACKATHON GUIDELINES
          </h1>

          <p className="text-[#a9e93f] font-['Outfit'] text-lg md:text-2xl tracking-widest uppercase">
            // Rules to Build. Rules to Innovate.
          </p>

          <p className="text-white/60 mt-4 font-['Outfit'] max-w-2xl mx-auto">
            Please read all the guidelines carefully before participating in
            CodeBug Hackathon.
          </p>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="text-center text-[#a9e93f] animate-pulse py-16">
            Loading hackathon guidelines...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center text-red-400 py-12">{error}</div>
        )}

        {/* Empty */}
        {!loading && !error && guidelinesData.length === 0 && (
          <div className="text-center text-white/60 py-16">
            Guidelines will be announced soon.
          </div>
        )}

        {/* Guidelines Cards */}
        {!loading && !error && guidelinesData.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            {guidelinesData.map((section, index) => {
              const details = Array.isArray(section.details)
                ? section.details
                : typeof section.details === "string"
                  ? section.details.split("\n").filter(Boolean)
                  : [];

              return (
                <motion.div
                  key={section._id || index}
                  variants={cardVariants}
                  whileHover={{ y: -6 }}
                  className="bg-[#0b0b1e]/90 backdrop-blur-md border border-[#5c6eea] p-6 lg:p-8 relative group hover:border-[#a9e93f] transition-all duration-300 shadow-[0_4px_20px_rgba(92,110,234,0.15)]"
                >
                  {/* Corner Decorations */}
                  <div className="absolute top-0 left-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f]" />
                  <div className="absolute top-0 right-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f]" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f]" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f]" />

                  <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
                    <div className="text-[#ce4df0] drop-shadow-[0_0_10px_rgba(206,77,240,0.5)] transition-all duration-300 group-hover:text-[#a9e93f] group-hover:scale-110">
                      <NeonIcon name={getGuidelineIcon(index)} size={34} />
                    </div>

                    <h2 className="text-xl md:text-2xl text-white font-['Outfit'] tracking-wide group-hover:text-[#a9e93f] transition-colors">
                      {section.title}
                    </h2>
                  </div>

                  <ul className="space-y-4">
                    {details.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex gap-3 text-[#e0e0e0] font-['Outfit'] text-base leading-relaxed"
                      >
                        <span className="text-[#ce4df0] mt-1">➤</span>

                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </PageWrapper>
  );
};

export default Guidelines;
