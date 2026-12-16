import React, { useEffect, useState } from "react";
import "./guidelines.css";
import { motion } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";

const Guidelines = () => {
  const [guidelinesData, setGuidelinesData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Guidelines";
    fetch('https://codebug-backend.vercel.app/api/guidelines')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setGuidelinesData(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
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

  const icons = ['👥', '⏰', '🚀', '🏆', '📍', '💡', '📝', '⚡', '🔥'];

  return (
    <PageWrapper className="pt-24 pb-12 min-h-screen">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-6xl text-[#ce4df0] font-['Outfit'] mb-4">
            MISSION GUIDELINES
          </h1>
          <p className="text-[#a9e93f] font-['Outfit'] text-xl md:text-2xl tracking-widest uppercase">
            // Read Carefully Before Proceeding
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
        >
          {loading && (
            <div className="col-span-full text-center text-white font-['Outfit'] animate-pulse">Loading guidelines...</div>
          )}

          {!loading && guidelinesData.length === 0 && (
            <div className="col-span-full text-center text-gray-500 font-['Outfit']">No guidelines available.</div>
          )}

          {!loading && guidelinesData.map((section, index) => (
            <motion.div
              key={section._id || index}
              variants={cardVariants}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-[#0b0b1e]/80 backdrop-blur-md border border-[#5c6eea] p-6 lg:p-8 relative group hover:border-[#a9e93f] transition-all duration-300 shadow-[0_4px_20px_rgba(92,110,234,0.15)] hover:shadow-[0_8px_30px_rgba(169,233,63,0.2)]"
            >
              {/* Pixel Corners */}
              <div className="absolute top-0 left-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f] transition-colors" />
              <div className="absolute top-0 right-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f] transition-colors" />
              <div className="absolute bottom-0 left-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f] transition-colors" />
              <div className="absolute bottom-0 right-0 w-2 h-2 bg-[#5c6eea] group-hover:bg-[#a9e93f] transition-colors" />

              <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
                <span className="text-3xl filter drop-shadow-md">{icons[index % icons.length]}</span>
                <h2 className="text-2xl text-white font-['Outfit'] tracking-wide group-hover:text-[#a9e93f] transition-colors">
                  {section.title}
                </h2>
              </div>

              <ul className="space-y-4">
                {(Array.isArray(section.details) ? section.details : (typeof section.details === 'string' ? section.details.split('\n') : [])).map((point, idx) => (
                  <li key={idx} className="flex gap-3 text-[#e0e0e0] font-['Outfit'] text-md leading-relaxed">
                    <span className="text-[#ce4df0] mt-1.5 text-xs">➤</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Guidelines;
