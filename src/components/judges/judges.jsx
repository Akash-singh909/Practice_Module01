import React, { useEffect } from "react";
import "./judges.css";
import PageWrapper from "../ui/PageWrapper";
import { motion } from "framer-motion";

const judges = () => {
  useEffect(() => {
    document.title = "Judge Panel | CodeBug Hackathon";
  }, []);

  return (
    <PageWrapper className="flex items-center justify-center">
      <div className="parent-judges w-full h-full flex flex-col items-center justify-center relative min-h-[80vh]">
        {/* We use PageWrapper's bg, so removing specific section bg if it conflicts, 
            but kept the overlay idea if needed. For now, simple centered content. */}

        <div className="flex flex-col items-center justify-center h-full w-full z-10 gap-16 px-4">
          <motion.h1
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="text-[30px] md:text-[50px] font-bold tracking-widest text-[#ce4df0] font-['Press_Start_2P'] uppercase text-center drop-shadow-[4px_4px_0_#5c6eea]"
          >
            Judging Panel
          </motion.h1>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-[#a9e93f] blur-[20px] opacity-20 animate-pulse"></div>
            <h2 className="relative text-[20px] md:text-[40px] font-bold tracking-[0.2em] text-[#f5deb3] font-['Press_Start_2P'] uppercase text-center border-4 border-[#5c6eea] p-8 shadow-[6px_6px_0_#ce4df0] bg-[#0b0b1e]">
              Disclose Soon
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
          >
            <img
              src="/gifs/owl.gif"
              alt="Waiting..."
              className="hidden md:block w-32 h-32 mt-8 opacity-80 image-pixelated"
            />
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default judges;
