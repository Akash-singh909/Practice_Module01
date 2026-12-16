import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const loadingTexts = [
    "INITIALIZING SYSTEM...",
    "LOADING ASSETS...",
    "ESTABLISHING CONNECTION...",
    "DECRYPTING DATA...",
    "ACCESS GRANTED"
];

const GlobalLoader = () => {
    const [textIndex, setTextIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setTextIndex((prev) => (prev + 1) % loadingTexts.length);
        }, 800);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030402] overflow-hidden">
            {/* Background Grid Effect */}
            <div
                className="absolute inset-0 opacity-10"
                style={{
                    backgroundImage: 'linear-gradient(#5c6eea 1px, transparent 1px), linear-gradient(90deg, #5c6eea 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            />

            {/* Radial Gradient overlay for vignette */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#030402] via-transparent to-[#030402] pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#030402] via-transparent to-[#030402] pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center scale-90 md:scale-100">
                {/* Glitchy Title */}
                <div className="mb-12 relative group">
                    <h1 className="text-5xl md:text-7xl font-black font-['Outfit'] text-transparent bg-clip-text bg-gradient-to-r from-[#ce4df0] to-[#a9e93f] relative z-10 tracking-tighter filter drop-shadow-[0_0_10px_rgba(206,77,240,0.5)]">
                        CODEBUG
                    </h1>
                    {/* Subtle pulse behind */}
                    <div className="absolute inset-0 blur-2xl bg-[#ce4df0]/20 animate-pulse" />
                </div>

                {/* Central tech spinner */}
                <div className="relative w-24 h-24 mb-16">
                    <motion.div
                        className="absolute inset-0 border-4 border-t-[#a9e93f] border-r-transparent border-b-[#ce4df0] border-l-transparent rounded-full shadow-[0_0_15px_rgba(169,233,63,0.3)]"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.div
                        className="absolute inset-2 border-2 border-t-transparent border-r-[#5c6eea] border-b-transparent border-l-[#a9e93f] rounded-full"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                    </div>
                </div>

                {/* Loading Bar Container */}
                <div className="w-72 md:w-96 relative">
                    {/* Status Text */}
                    <div className="flex justify-between text-xs font-mono text-[#5c6eea] mb-2">
                        <span className="uppercase tracking-widest animate-pulse">{loadingTexts[textIndex]}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-[#1a1a2e] relative overflow-hidden ring-1 ring-[#5c6eea]/30">
                        <motion.div
                            className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-[#ce4df0] via-[#5c6eea] to-[#a9e93f]"
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3.5, ease: "easeInOut" }}
                        />
                        {/* Scanning Line Effect on Bar */}
                        <motion.div
                            className="absolute top-0 bottom-0 w-20 bg-white/40 blur-md"
                            initial={{ x: "-100%" }}
                            animate={{ x: "400%" }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                    </div>

                    {/* Decorative tech markers */}
                    <div className="flex justify-between mt-1 opacity-50">
                        <div className="w-2 h-2 border-l border-b border-[#5c6eea]" />
                        <div className="w-2 h-2 border-r border-b border-[#5c6eea]" />
                    </div>

                    {/* Coordinates decorative text */}
                    <div className="absolute -bottom-8 left-0 right-0 flex justify-between text-[10px] text-[#5c6eea]/40 font-mono">
                        <span>SYS.32.90</span>
                        <span>SEC.MAIN</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GlobalLoader;
