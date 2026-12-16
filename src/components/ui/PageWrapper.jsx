import React, { Suspense } from "react";
import { motion } from "framer-motion";
import PixelSnow from "../ui/PixelSnow";
import { Footer } from "../"; // Adjust import path as needed
import "./PageWrapper.css"; // We'll create this for common layout styles

const PageWrapper = ({ children, className = "" }) => {
    return (
        <div className={`page-wrapper relative overflow-hidden min-h-screen bg-[#030402] text-white ${className}`}>
            {/* Background Layer */}
            <div className="fixed inset-0 z-0">
                <Suspense fallback={null}>
                    <PixelSnow color="#5c6eea" />
                </Suspense>
            </div>

            {/* Content Layer */}
            <div className="relative z-10 w-full">
                {children}
            </div>
        </div>
    );
};

export default PageWrapper;
