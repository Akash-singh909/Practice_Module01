import { useEffect, useState } from "react";
import "./projects.css";
import ReactGA from "react-ga";
import { m, AnimatePresence } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import { API_BASE_URL } from "../../config/api";

const CATEGORY_ORDER = [
  "SMART AUTOMATION",
  "TECH FOR BHARAT",
  "GREEN INNOVATION",
  "WOMEN SAFETY",
];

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
    <m.div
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
          <m.div animate={{ rotate: isOpen ? 90 : 0 }}>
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
          </m.div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <m.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-[#f5deb3] font-['Outfit'] text-xl leading-relaxed border-t border-white/10 pt-4"
            >
              {descriptionContent}
            </m.div>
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
    </m.div>
  );
};

const Wrapper = ({ embedded, children }) =>
  embedded ? (
    <>{children}</>
  ) : (
    <PageWrapper className="pt-24 pb-12">{children}</PageWrapper>
  );

const Set1 = ({ embedded = false }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  useEffect(() => {
    if (!embedded) document.title = "Projects - Set 1";
    fetch(`${API_BASE_URL}/problem-statements/1`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.success) {
          throw new Error(
            data?.message || "Unable to fetch problem statements",
          );
        }
        setProjects(Array.isArray(data?.data?.ps) ? data.data.ps : []);
      })
      .catch((err) => {
        console.error("Problem Statements Set 1 API error:", err);
        setProjects([]);
      })
      .finally(() => setLoading(false));
  }, [embedded]);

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
          <m.div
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
          </m.div>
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

              <m.div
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
              </m.div>
            </section>
          ))}
        </div>
      </div>
    </Wrapper>
  );
};

export default Set1;
