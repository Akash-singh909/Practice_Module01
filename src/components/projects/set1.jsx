import React, { useEffect, useState } from "react";
import "./projects.css";
import ReactGA from "react-ga";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import { API_BASE_URL } from "../../config/api";

const CATEGORY_ORDER = [
  "SMART AUTOMATION",
  "TECH FOR BHARAT",
  "GREEN INNOVATION",
  "WOMEN SAFETY",
];

const FALLBACK_PS_BY_CATEGORY = {
  "SMART AUTOMATION": [
    {
      _id: "ST001",
      code: "ST001",
      category: "SMART AUTOMATION",
      title: "Smart Document Detective",
      summary:
        "An AI system that verifies identity documents and detects mismatches between multiple documents.",
      problem:
        "Government offices spend a lot of time manually verifying documents like identity proof, PAN, and address proof. Fake or mismatched documents lead to fraud and delays.",
      whatToBuild:
        "Build an AI-powered tool that can analyze multiple documents, detect mismatches, verify authenticity, and assist officials in faster approval.",
    },
    {
      _id: "ST002",
      code: "ST002",
      category: "SMART AUTOMATION",
      title: "Price Police AI",
      summary:
        "An AI system that detects suspicious or overpriced government procurement bids.",
      problem:
        "Government departments sometimes receive procurement bids with unusually high prices compared to market rates, leading to misuse of public funds.",
      whatToBuild:
        "Build a system that compares quoted prices with historical data and market prices to flag suspicious or overpriced bids.",
    },
    {
      _id: "ST003",
      code: "ST003",
      category: "SMART AUTOMATION",
      title: "Route Genius",
      summary:
        "An intelligent routing system that finds optimal routes for public service vehicles.",
      problem:
        "City services like ambulances, garbage trucks, and buses often lose time due to traffic congestion and inefficient routes.",
      whatToBuild:
        "Build a system that uses traffic data and route optimization algorithms to suggest the fastest and most efficient routes.",
    },
    {
      _id: "ST004",
      code: "ST004",
      category: "SMART AUTOMATION",
      title: "Smart University Data Automation",
      summary:
        "A smart analytics system that converts university data into meaningful insights.",
      problem:
        "Universities collect large amounts of student data like attendance, marks, and participation, but this data is rarely analyzed properly.",
      whatToBuild:
        "Build a platform that analyzes academic data and generates performance reports, insights, and recommendations for students and teachers.",
    },
    {
      _id: "ST005",
      code: "ST005",
      category: "SMART AUTOMATION",
      title: "Smart Inventory & Stockout Predictor",
      summary:
        "An automated forecasting system that predicts stock shortages and overstocking in supply chains.",
      problem:
        "Warehouses and local distributors often face sudden stockouts or excess dead stock because manual reorder tracking reacts too late to demand spikes.",
      whatToBuild:
        "Build a dashboard and prediction engine that tracks sales velocity, flags low-stock alerts early, and recommends optimal reorder quantities.",
    },
    {
      _id: "ST006",
      code: "ST006",
      category: "SMART AUTOMATION",
      title: "Automated Invoice & Bill Reconciliation",
      summary:
        "A workflow automation tool that extracts invoice data and matches bills against purchase orders.",
      problem:
        "Finance and operations teams waste hours manually checking invoices, tax totals, and line items, leading to billing errors and delayed payments.",
      whatToBuild:
        "Build a system that parses uploaded bills/invoices, cross-checks amounts and GST/tax details, and highlights discrepancies for quick review.",
    },
  ],
  "TECH FOR BHARAT": [
    {
      _id: "TB001",
      code: "TB001",
      category: "TECH FOR BHARAT",
      title: "Complaint Hero",
      summary:
        "An AI system that automatically categorizes and routes citizen complaints.",
      problem:
        "Citizen complaints often get delayed because they are manually sorted and forwarded to the correct department.",
      whatToBuild:
        "Build an AI-powered complaint routing system that reads complaints, classifies them, detects urgency, and sends them to the appropriate department.",
    },
    {
      _id: "TB002",
      code: "TB002",
      category: "TECH FOR BHARAT",
      title: "Policy Translator Bot",
      summary:
        "A GenAI chatbot that explains complex government policies in simple language.",
      problem:
        "Many citizens struggle to understand government schemes and policies because the language used is too complex.",
      whatToBuild:
        "Build a multilingual AI assistant that explains government policies in simple language and regional languages.",
    },
    {
      _id: "TB003",
      code: "TB003",
      category: "TECH FOR BHARAT",
      title: "Smart Government Service Automation",
      summary:
        "An AI platform that automates government application processes.",
      problem:
        "Many government services involve slow manual processes and long waiting times.",
      whatToBuild:
        "Build a system that automates document verification, application processing, and provides real-time status updates to citizens.",
    },
    {
      _id: "TB004",
      code: "TB004",
      category: "TECH FOR BHARAT",
      title: "Smart Healthcare Access System",
      summary:
        "A platform that helps users find nearby healthcare services based on symptoms.",
      problem:
        "People in rural or semi-urban areas often struggle to find nearby hospitals or doctors quickly.",
      whatToBuild:
        "Build an app that suggests nearby hospitals, provides symptom-based guidance, and allows users to book appointments.",
    },
    {
      _id: "TB005",
      code: "TB005",
      category: "TECH FOR BHARAT",
      title: "Kisan Mandi Price & Crop Advisor",
      summary:
        "A vernacular advisory app that helps farmers compare mandi rates and plan crop sales.",
      problem:
        "Small farmers often lack real-time mandi price visibility and local weather/storage guidance, forcing distress sales at lower prices.",
      whatToBuild:
        "Build a simple regional-language web or mobile tool showing nearby mandi prices, trends, and practical crop/storage advice.",
    },
    {
      _id: "TB006",
      code: "TB006",
      category: "TECH FOR BHARAT",
      title: "Skill & Local Job Bridge",
      summary:
        "A platform that maps vocational skills of youth to nearby apprenticeships and entry-level jobs.",
      problem:
        "Job seekers in tier-2, tier-3, and rural towns often miss relevant local openings and skill-building opportunities due to fragmented information.",
      whatToBuild:
        "Build a lightweight matching platform that recommends local roles, apprenticeships, and free upskilling resources based on user skills.",
    },
  ],
  "GREEN INNOVATION": [
    {
      _id: "GI001",
      code: "GI001",
      category: "GREEN INNOVATION",
      title: "Green Report Card",
      summary:
        "An AI system that analyzes sustainability reports and detects false environmental claims.",
      problem:
        "Many companies claim to be environmentally friendly without proper proof, leading to greenwashing.",
      whatToBuild:
        "Build an AI system that analyzes environmental reports and detects exaggerated or misleading sustainability claims.",
    },
    {
      _id: "GI002",
      code: "GI002",
      category: "GREEN INNOVATION",
      title: "Carbon Footprint Explainer",
      summary:
        "A GenAI assistant that explains how daily activities affect the environment.",
      problem:
        "Most people are unaware of how their everyday activities contribute to pollution and climate change.",
      whatToBuild:
        "Build an AI assistant that calculates carbon footprint and suggests simple eco-friendly improvements.",
    },
    {
      _id: "GI003",
      code: "GI003",
      category: "GREEN INNOVATION",
      title: "Smart Waste Segregation System",
      summary:
        "An AI-based waste classification system that helps people segregate waste properly.",
      problem:
        "Improper waste segregation leads to inefficient recycling and environmental pollution.",
      whatToBuild:
        "Build a mobile app that identifies waste items using the camera and guides users on proper disposal.",
    },
    {
      _id: "GI004",
      code: "GI004",
      category: "GREEN INNOVATION",
      title: "Eco-Friendly Habit Tracker",
      summary:
        "A mobile app that encourages users to adopt eco-friendly habits.",
      problem:
        "Small daily habits like excessive electricity use and plastic waste contribute significantly to environmental damage.",
      whatToBuild:
        "Build an app that tracks eco-friendly actions, provides sustainability tips, and rewards users for green habits.",
    },
    {
      _id: "GI005",
      code: "GI005",
      category: "GREEN INNOVATION",
      title: "Campus & Building Energy Saver",
      summary:
        "A smart energy monitoring system that spots idle power usage in classrooms, labs, and offices.",
      problem:
        "Lights, fans, ACs, and lab equipment frequently stay powered on in empty rooms, wasting electricity and increasing utility bills.",
      whatToBuild:
        "Build a monitoring and alert dashboard that tracks usage patterns, highlights wastage spikes, and suggests energy-saving schedules.",
    },
    {
      _id: "GI006",
      code: "GI006",
      category: "GREEN INNOVATION",
      title: "Water & Rainwater Harvesting Planner",
      summary:
        "A planning tool that estimates rooftop rainwater potential and tracks local water conservation.",
      problem:
        "Communities and campuses often miss opportunities to harvest rainwater or track water leaks and tank levels effectively.",
      whatToBuild:
        "Build an interactive calculator and tracker that estimates water collection potential, logs usage, and gives conservation reminders.",
    },
  ],
  "WOMEN SAFETY": [
    {
      _id: "WS001",
      code: "WS001",
      category: "WOMEN SAFETY",
      title: "SafeRoute for Her",
      summary:
        "An AI-powered navigation system that suggests safer routes for women.",
      problem:
        "Women traveling alone may unknowingly pass through unsafe areas.",
      whatToBuild:
        "Build an app that uses crime data and location insights to recommend safer routes.",
    },
    {
      _id: "WS002",
      code: "WS002",
      category: "WOMEN SAFETY",
      title: "Legal Rights Guide for Survivors",
      summary:
        "A GenAI chatbot that helps survivors understand legal procedures and their rights.",
      problem:
        "Many survivors of abuse struggle to understand legal procedures and how to seek help.",
      whatToBuild:
        "Build an empathetic chatbot that explains legal rights, FIR filing steps, and connects users to legal aid.",
    },
    {
      _id: "WS003",
      code: "WS003",
      category: "WOMEN SAFETY",
      title: "Smart Public Safety Map",
      summary: "A map-based platform that shows safety ratings of locations.",
      problem:
        "People often lack information about the safety of unfamiliar areas.",
      whatToBuild:
        "Build a platform that displays safe and unsafe zones, allows incident reporting, and provides safety alerts.",
    },
    {
      _id: "WS004",
      code: "WS004",
      category: "WOMEN SAFETY",
      title: "Emergency Evidence Recorder",
      summary:
        "A mobile app that records evidence automatically during emergency situations.",
      problem:
        "Victims often cannot collect evidence during unsafe situations.",
      whatToBuild:
        "Build an SOS-based system that records audio, video, and location data and stores it securely for later investigation.",
    },
    {
      _id: "WS005",
      code: "WS005",
      category: "WOMEN SAFETY",
      title: "Safe Commute & Trusted Check-In",
      summary:
        "A live travel check-in system that alerts trusted contacts if a commuter misses a milestone or stops unexpectedly.",
      problem:
        "Late-evening commutes on public transport or cabs can feel risky when family or friends don't have timely arrival confirmation.",
      whatToBuild:
        "Build a check-in timer and live status share feature with one-tap SOS alerts and automatic notifications when a trip is delayed.",
    },
    {
      _id: "WS006",
      code: "WS006",
      category: "WOMEN SAFETY",
      title: "Anonymous Workplace & Campus Safety Reporter",
      summary:
        "A confidential reporting and response tracker for harassment or safety hazards in colleges and workplaces.",
      problem:
        "Individuals often hesitate to report harassment or unsafe conditions due to fear of identity exposure or lack of case visibility.",
      whatToBuild:
        "Build a secure reporting portal with anonymous ticket tracking, clear escalation steps, and helpline/support resources.",
    },
  ],
};

function inferCategory(item, fallbackCategory) {
  const raw = (
    item.category ||
    item.theme ||
    item.domain ||
    fallbackCategory ||
    ""
  )
    .toString()
    .trim()
    .toUpperCase();
  if (CATEGORY_ORDER.includes(raw)) return raw;
  const code = (item.code || item._id || "").toString().toUpperCase();
  if (code.startsWith("ST")) return "SMART AUTOMATION";
  if (code.startsWith("TB")) return "TECH FOR BHARAT";
  if (code.startsWith("GI")) return "GREEN INNOVATION";
  if (code.startsWith("WS")) return "WOMEN SAFETY";
  return raw || "GENERAL";
}

function groupByCategory(items) {
  const grouped = {};
  for (const cat of CATEGORY_ORDER) {
    grouped[cat] = [];
  }
  for (const item of items) {
    const cat = inferCategory(item, null);
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push({ ...item, category: cat });
  }
  return Object.entries(grouped).filter(([, list]) => list.length > 0);
}

const ProjectCard = ({ project, isOpen, onClick }) => {
  const descriptionContent =
    project.problem || project.whatToBuild ? (
      <div className="space-y-3 text-lg">
        {project.summary && <p>{project.summary}</p>}
        {project.problem && (
          <p>
            <strong className="text-[#a9e93f]">PROBLEM:</strong>{" "}
            {project.problem}
          </p>
        )}
        {project.whatToBuild && (
          <p>
            <strong className="text-[#a9e93f]">WHAT TO BUILD:</strong>{" "}
            {project.whatToBuild}
          </p>
        )}
      </div>
    ) : (
      project.details || ""
    );

  return (
    <motion.div
      layout
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`cursor-pointer overflow-hidden border-2 transition-all duration-300 relative
                ${
                  isOpen
                    ? "border-[#ce4df0] bg-[#0b0b1e] shadow-[4px_4px_0_#ce4df0] col-span-1 md:col-span-2 row-span-2"
                    : "border-[#5c6eea] bg-[#0b0b1e]/60 hover:bg-[#0b0b1e] hover:shadow-[2px_2px_0_#5c6eea]"
                }
            `}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={!isOpen ? { scale: 1.02 } : {}}
    >
      <div className="p-6 flex flex-col h-full justify-between gap-4">
        <div className="flex justify-between items-start gap-2">
          <div>
            {project.code && (
              <span className="inline-block text-xs font-['Press_Start_2P'] text-[#a9e93f] mb-2">
                {project.code}
              </span>
            )}
            <h3
              className={`font-['Outfit'] uppercase tracking-wider leading-tight transition-all duration-300
                          ${isOpen ? "text-3xl text-[#a9e93f]" : "text-2xl text-white"}`}
            >
              {project.title || "Untitled Problem Statement"}
            </h3>
          </div>
          <motion.div animate={{ rotate: isOpen ? 90 : 0 }}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isOpen ? "#a9e93f" : "#5c6eea"}
              strokeWidth="2"
              strokeLinecap="square"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </motion.div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-[#f5deb3] font-['Outfit'] text-xl leading-relaxed border-t border-white/10 pt-4"
            >
              {descriptionContent}
            </motion.div>
          )}
        </AnimatePresence>

        {!isOpen && (
          <p className="text-white/40 font-['Outfit'] text-sm uppercase tracking-widest mt-2">
            Click to expand
          </p>
        )}
      </div>

      {isOpen && (
        <div className="absolute bottom-0 right-0 w-4 h-4 bg-[#ce4df0]" />
      )}
    </motion.div>
  );
};

const Wrapper = ({ embedded, children }) =>
  embedded ? <>{children}</> : <PageWrapper className="pt-24 pb-12">{children}</PageWrapper>;

const Set1 = ({ embedded = false }) => {
  const [projects, setProjects] = useState([]);
  const [theme, setTheme] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const fallbackAll = Object.entries(FALLBACK_PS_BY_CATEGORY).flatMap(
    ([cat, list]) => list.map((item) => ({ ...item, category: cat })),
  );

  useEffect(() => {
    if (!embedded) document.title = "Projects - Set 1";
    fetch(`${API_BASE_URL}/problem-statements/1`)
      .then((res) => res.json())
      .then((data) => {
        const apiPs = data?.success && data?.data?.ps ? data.data.ps : [];
        if (apiPs.length > 0) {
          setProjects(apiPs);
          setTheme(data.data.theme || "");
        } else {
          setProjects(fallbackAll);
          setTheme("ALL THEMES");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setProjects(fallbackAll);
        setTheme("ALL THEMES");
        setLoading(false);
      });
  }, []);

  const handleCardClick = (id) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: `Projects - set 1 - ${id}`,
    });
    setActiveId(activeId === id ? null : id);
  };

  const categorySections = groupByCategory(projects);
  const visibleSections =
    selectedCategory === "ALL"
      ? categorySections
      : categorySections.filter(([cat]) => cat === selectedCategory);

  return (
    <Wrapper embedded={embedded}>
      <div className="parent-software max-w-[90%] mx-auto flex flex-col gap-10">
        {!embedded && (
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center"
        >
          <h1 className="text-[35px] md:text-[50px] text-[#ce4df0] font-['Press_Start_2P'] drop-shadow-[4px_4px_0_#5c6eea] mb-4">
            Problem Statements
          </h1>
          {/* {theme && (
            <p className="text-white font-['Outfit'] text-2xl uppercase tracking-widest mb-2">
              THEME: <span className="text-[#a9e93f]">{theme}</span>
            </p>
          )} */}
          <p className="projects-disclaimer text-[#a9e93f] font-['Outfit'] text-xl tracking-wider">
            OWN/UNIQUE PROBLEM STATEMENTS ARE ALSO WELCOMED
          </p>
        </motion.div>
        )}

        {!loading && categorySections.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`px-4 py-2 border-2 font-['Outfit'] uppercase tracking-wider text-sm md:text-base cursor-pointer transition-all ${
                selectedCategory === "ALL"
                  ? "border-[#ce4df0] bg-[#ce4df0] text-white"
                  : "border-[#5c6eea] bg-[#0b0b1e]/70 text-white hover:border-[#a9e93f]"
              }`}
            >
              All Categories
            </button>
            {categorySections.map(([cat, list]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 border-2 font-['Outfit'] uppercase tracking-wider text-sm md:text-base cursor-pointer transition-all ${
                  selectedCategory === cat
                    ? "border-[#ce4df0] bg-[#ce4df0] text-white"
                    : "border-[#5c6eea] bg-[#0b0b1e]/70 text-white hover:border-[#a9e93f]"
                }`}
              >
                {cat} ({list.length})
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="text-center text-white font-['Press_Start_2P'] animate-pulse">
            Loading problems...
          </div>
        )}

        {!loading && visibleSections.length === 0 && (
          <div className="text-center text-gray-500 font-['Outfit']">
            No problem statements found.
          </div>
        )}

        <div className="flex flex-col gap-12">
          {visibleSections.map(([categoryName, items]) => (
            <section key={categoryName} className="flex flex-col gap-5">
              <div className="flex items-center justify-between border-b-2 border-[#5c6eea]/60 pb-2">
                <h2 className="text-2xl md:text-3xl text-[#a9e93f] font-['Outfit'] uppercase tracking-wider">
                  {categoryName}
                </h2>
                <span className="text-white/60 font-['Outfit'] text-sm uppercase tracking-widest">
                  {items.length} Challenges
                </span>
              </div>

              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                layout
              >
                {items.map((project, index) => {
                  const uniqueKey = `${categoryName}-${project._id || project.code || index}`;
                  return (
                    <ProjectCard
                      key={uniqueKey}
                      project={project}
                      isOpen={activeId === uniqueKey}
                      onClick={() => handleCardClick(uniqueKey)}
                    />
                  );
                })}
              </motion.div>
            </section>
          ))}
        </div>
      </div>
    </Wrapper>
  );
};

export default Set1;
