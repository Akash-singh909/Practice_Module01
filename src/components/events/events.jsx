import React, { useEffect, useState } from "react";
import "./events.css";
import ReactGA from "react-ga";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";

const Events = () => {
  useEffect(() => {
    document.title = "Stages";
  }, []);

  const [activeStage, setActiveStage] = useState("1");
  const [eventsData, setEventsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://codebug-backend.vercel.app/api/events')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setEventsData(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleLinkClick = (url, label) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: `Events link - ${label}`,
    });
    window.open(url, "_blank");
  };

  const handleStage = (stage) => {
    setActiveStage(stage);
    ReactGA.event({
      category: "Button",
      action: "click",
      label: `Events Stage-${stage}`,
    });
  };

  const getProgressWidth = () => {
    if (eventsData.length <= 1) return "100%";
    const index = parseInt(activeStage) - 1;
    const percentage = (index / (eventsData.length - 1)) * 100;
    return `${percentage}%`;
  };

  return (
    <PageWrapper className="pt-24 pb-12 flex flex-col items-center justify-start min-h-screen">
      <div className="parent-events w-full max-w-6xl mx-auto px-4 flex flex-col gap-12">

        {loading && (
          <div className="text-center text-white font-['Outfit'] animate-pulse">Loading stages...</div>
        )}

        {!loading && eventsData.length > 0 && (
          <>
            {/* Progress Bar Section */}
            <div className="events-progress-bar w-full max-w-4xl mx-auto relative mb-8">
              <div className="flex justify-between mb-4 relative z-20">
                {eventsData.map((_, index) => {
                  const stageId = (index + 1).toString();
                  return (
                    <motion.button
                      key={stageId}
                      onClick={() => handleStage(stageId)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`cursor-pointer font-['Outfit'] text-[10px] md:text-sm px-4 py-2 transition-colors duration-300
                                          ${activeStage === stageId ? 'text-[#a9e93f]' : 'text-white/60 hover:text-white'}`}
                    >
                      Stage {stageId}
                    </motion.button>
                  );
                })}
              </div>

              <div className="h-2 bg-white/10 rounded-full relative overflow-hidden ring-1 ring-[#5c6eea]/30">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#5c6eea] to-[#ce4df0]"
                  initial={{ width: "0%" }}
                  animate={{ width: getProgressWidth() }}
                  transition={{ type: "spring", stiffness: 50, damping: 15 }}
                />
              </div>
            </div>

            {/* Content Container */}
            <div className="events-container w-full min-h-[400px] relative perspective-1000">
              <AnimatePresence mode="wait">
                {eventsData.map((item, index) => {
                  const stageId = (index + 1).toString();
                  if (activeStage !== stageId) return null;

                  return (
                    <motion.div
                      key={stageId}
                      initial={{ opacity: 0, x: 20, rotateY: -10 }}
                      animate={{ opacity: 1, x: 0, rotateY: 0 }}
                      exit={{ opacity: 0, x: -20, rotateY: 10 }}
                      transition={{ duration: 0.4 }}
                      className="w-full bg-[#0b0b1e]/90 border-2 border-[#5c6eea] shadow-[4px_4px_0_#ce4df0] p-6 md:p-12 relative overflow-y-auto max-h-[60vh] md:max-h-none"
                    >
                      {/* Decorative Corner Pixel */}
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#ce4df0]" />
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#ce4df0]" />

                      <div className="space-y-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                          <h1 className="text-3xl md:text-4xl text-[#a9e93f] font-['Outfit'] tracking-wide">{item.title}</h1>
                          {item.url && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleLinkClick(item.url, item.title)}
                              className="bg-[#ce4df0] text-white font-['Outfit'] text-xl px-4 py-2 border-2 border-white shadow-[2px_2px_0_#fff] hover:bg-[#a9e93f] hover:text-black transition-colors"
                            >
                              📥 LINK / DOWNLOAD
                            </motion.button>
                          )}
                        </div>
                        <div className="font-['Outfit'] text-xl md:text-2xl text-white/90 leading-relaxed tracking-wide space-y-4">
                          {Array.isArray(item.details) ? (
                            item.details.map((line, idx) => (
                              <p key={idx}>{line}</p>
                            ))
                          ) : (
                            <p>{item.details}</p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
};

export default Events;
