import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { m, LazyMotion } from "framer-motion";
import ReactGA from "react-ga";
import PageWrapper from "../ui/PageWrapper";
import Set1 from "./set1.jsx";
import Set2 from "./set2.jsx";
import "./projects.css";

const loadDomMax = () =>
  import("../../motion-dom-max.js").then((module) => module.default);

const SETS = [
  { key: "1", label: "Set 1", Component: Set1 },
  { key: "2", label: "Set 2", Component: Set2 },
];

/**
 * /problem-statements  (Set 1 by default)
 * /problem-statements?set=2
 * The old /set1 and /set2 addresses redirect here.
 */
const ProblemStatements = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeKey = SETS.some((s) => s.key === searchParams.get("set"))
    ? searchParams.get("set")
    : "1";
  const tabRefs = useRef({});

  useEffect(() => {
    document.title = "Problem Statements | CodeBug Hackathon";
  }, []);

  const selectSet = (key, focus = false) => {
    try {
      ReactGA.event({
        category: "Problem Statements",
        action: "Set Selected",
        label: `Set ${key}`,
      });
    } catch {
      /* analytics unavailable */
    }
    setSearchParams(key === "1" ? {} : { set: key }, { replace: true });
    if (focus) tabRefs.current[key]?.focus();
  };

  // Arrow-key navigation between tabs (WAI-ARIA tabs pattern)
  const onTabKeyDown = (event) => {
    const index = SETS.findIndex((s) => s.key === activeKey);
    let next = null;
    if (event.key === "ArrowRight") next = SETS[(index + 1) % SETS.length];
    if (event.key === "ArrowLeft")
      next = SETS[(index - 1 + SETS.length) % SETS.length];
    if (event.key === "Home") next = SETS[0];
    if (event.key === "End") next = SETS[SETS.length - 1];
    if (next) {
      event.preventDefault();
      selectSet(next.key, true);
    }
  };

  const Active = SETS.find((s) => s.key === activeKey).Component;

  return (
    <PageWrapper className="pt-24 pb-12">
      <div className="parent-software max-w-[90%] mx-auto flex flex-col gap-8">
        <m.header
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center"
        >
          <h1 className="text-[28px] sm:text-[35px] md:text-[50px] text-[#ce4df0] font-['Press_Start_2P'] drop-shadow-[4px_4px_0_#5c6eea] mb-4 leading-tight">
            Problem Statements
          </h1>
          <p className="projects-disclaimer text-[#a9e93f] font-['Outfit'] text-base sm:text-xl tracking-wider">
            OWN/UNIQUE PROBLEM STATEMENTS ARE ALSO WELCOMED
          </p>
        </m.header>

        <div
          role="tablist"
          aria-label="Problem statement sets"
          className="flex justify-center gap-3"
          onKeyDown={onTabKeyDown}
        >
          {SETS.map(({ key, label }) => {
            const selected = key === activeKey;
            return (
              <button
                key={key}
                ref={(el) => (tabRefs.current[key] = el)}
                type="button"
                role="tab"
                id={`ps-tab-${key}`}
                aria-selected={selected}
                aria-controls={`ps-panel-${key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectSet(key)}
                className={`min-w-[7rem] px-5 py-2.5 border-2 font-['Outfit'] uppercase tracking-wider text-base md:text-lg cursor-pointer transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9e93f] ${
                  selected
                    ? "border-[#a9e93f] bg-[#a9e93f] text-black shadow-[3px_3px_0_#5c6eea]"
                    : "border-[#5c6eea] bg-[#0b0b1e]/70 text-white hover:border-[#a9e93f]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`ps-panel-${activeKey}`}
          aria-labelledby={`ps-tab-${activeKey}`}
          tabIndex={-1}
        >
          <LazyMotion features={loadDomMax} strict>
            <Active key={activeKey} embedded />
          </LazyMotion>
        </div>
      </div>
    </PageWrapper>
  );
};

export default ProblemStatements;
