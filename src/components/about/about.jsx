import React, { useEffect, useState } from "react";
import ReactGA from "react-ga";
import { motion } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import NeonIcon from "../ui/NeonIcon";
import "./about.css";

import { API_BASE_URL as API_URL } from "../../config/api";

const Wrapper = ({ embedded, children }) =>
  embedded ? <>{children}</> : <PageWrapper className="pt-24 pb-12 min-h-screen">{children}</PageWrapper>;

const About = ({ embedded = false }) => {
  const HeadingTag = embedded ? "h2" : "h1";
  const SectionTag = embedded ? "h3" : "h2";
  const [aboutData, setAboutData] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleWebClicks = (webLink) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: webLink,
    });
    window.open(webLink, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    if (!embedded) document.title = "About Us";
    fetch(`${API_URL}/about-us`)
      .then((res) => res.json())
      .then((data) => {
        console.log("About Us Data:", data);
        if (data.success) {
          setAboutData(data.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("About Us Error:", err);
        setLoading(false);
      });
  }, []);

  const fadeIn = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  return (
    <Wrapper embedded={embedded}>
      <div
        id="about"
        className={`w-full max-w-7xl mx-auto px-4 md:px-8 ${embedded ? "space-y-12" : "space-y-20"}`}
      >
        {/* Header Section */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center space-y-4"
        >
          <HeadingTag className={`${embedded ? "text-3xl md:text-5xl" : "text-4xl md:text-6xl"} text-[#ce4df0] font-['Outfit']`}>
            WHO WE ARE
          </HeadingTag>
          <div className="w-24 h-1 bg-[#a9e93f] mx-auto mt-6" />
        </motion.div>

        {/* Content Grid */}
        <motion.div className="grid grid-cols-1 gap-16 md:gap-24">
          {loading && (
            <div className="text-center text-white font-['Outfit'] animate-pulse">
              Loading content...
            </div>
          )}

          {!loading && aboutData.length === 0 && (
            <div className="text-center text-gray-500 font-['Outfit']">
              No information available at the moment.
            </div>
          )}

          {!loading &&
            aboutData.map((item, index) => {
              const isEven = index % 2 === 0;

              return (
                <motion.div key={item._id} className="relative group">
                  <div
                    className={`absolute -inset-1 bg-gradient-to-${isEven ? "r" : "l"} from-[#ce4df0] to-[#5c6eea] rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000`}
                  ></div>
                  <div className="relative bg-[#0b0b1e]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-8 md:p-12 overflow-hidden">
                    <div
                      className={`absolute top-0 ${isEven ? "right-0" : "left-0"} p-4 opacity-10 ${!isEven && "transform scale-x-[-1]"}`}
                    >
                      <svg
                        width="100"
                        height="100"
                        viewBox="0 0 24 24"
                        fill="white"
                      >
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                      </svg>
                    </div>

                    <div
                      className={`flex flex-col md:flex-row${!isEven ? "-reverse" : ""} gap-8 items-start`}
                    >
                      <div
                        className={`flex-1 space-y-6 ${!isEven ? "text-right" : ""}`}
                      >
                        <SectionTag
                          {...(item.url
                            ? {
                                role: "link",
                                tabIndex: 0,
                                onKeyDown: (e) => e.key === "Enter" && handleWebClicks(item.url),
                              }
                            : {})}
                          className={`text-2xl md:text-3xl text-[#a9e93f] font-['Outfit'] leading-tight ${item.url ? "cursor-pointer hover:underline decoration-2 underline-offset-8" : ""}`}
                          onClick={() => item.url && handleWebClicks(item.url)}
                        >
                          <span className="text-white text-lg block mb-2 font-['Outfit']">
                            0{index + 1}. SECTION
                          </span>
                          {item.title} {item.url && "↗"}
                        </SectionTag>
                        <p className="text-[#e0e0e0] font-['Outfit'] text-lg md:text-xl leading-relaxed whitespace-pre-wrap">
                          {item.details}
                        </p>
                      </div>
                      <div
                        className={`flex-shrink-0 w-full md:w-1/3 h-64 bg-black/50 rounded-xl border border-[#a9e93f]/30 flex items-center justify-center relative overflow-hidden group-hover:border-[#a9e93f] transition-colors`}
                      >
                        <div className="absolute inset-0 bg-[url('/images/topography.svg')] opacity-20 bg-repeat"></div>
                        <div className="relative z-10 text-[#a9e93f] drop-shadow-[0_0_15px_rgba(169,233,63,0.5)]">
                          <NeonIcon
                            name={
                              ["rocket", "landmark", "sparkles", "pin"][
                                index % 4
                              ]
                            }
                            size={76}
                            className="transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
        </motion.div>
      </div>
    </Wrapper>
  );
};

export default About;
