import { useEffect, useState } from "react";
import "./projects.css";
import ReactGA from "react-ga";
import { m, AnimatePresence } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import { API_BASE_URL } from "../../config/api";

const ProjectCard = ({ title, description, isOpen, onClick }) => {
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
        <div className="flex justify-between items-start">
          <h2
            className={`font-['Outfit'] uppercase tracking-wider leading-none transition-all duration-300
                        ${isOpen ? "text-3xl text-[#a9e93f]" : "text-2xl text-white"}`}
          >
            {title}
          </h2>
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
              {description}
            </m.div>
          )}
        </AnimatePresence>

        {!isOpen && (
          <p className="text-white/40 font-['Outfit'] text-sm uppercase tracking-widest mt-2">
            Click to expand
          </p>
        )}
      </div>

      {/* Decorative Corner Pixel */}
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

const Set2 = ({ embedded = false }) => {
  const [projects, setProjects] = useState([]);
  const [theme, setTheme] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    if (!embedded) document.title = "Projects - Set 2";
    fetch(`${API_BASE_URL}/problem-statements/2`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setProjects(data.data.ps || []);
          setTheme(data.data.theme || "");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [embedded]);

  const handleCardClick = (id) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: `Projects - set 2 - ${id}`,
    });
    setActiveId(activeId === id ? null : id);
  };

  return (
    <Wrapper embedded={embedded}>
      <div className="parent-software max-w-[90%] mx-auto flex flex-col gap-8">
        {!embedded && (
          <m.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-center"
          >
            <h1 className="text-[35px] md:text-[50px] text-[#ce4df0] font-['Press_Start_2P'] drop-shadow-[4px_4px_0_#5c6eea] mb-4">
              Projects - Set 2
            </h1>
            {theme && (
              <p className="text-white font-['Outfit'] text-2xl uppercase tracking-widest mb-2">
                THEME: <span className="text-[#a9e93f]">{theme}</span>
              </p>
            )}
            <p className="projects-disclaimer text-[#a9e93f] font-['Outfit'] text-xl tracking-wider">
              OWN/UNIQUE PROBLEM STATEMENTS ARE ALSO WELCOMED
            </p>
          </m.div>
        )}

        {loading && (
          <div className="text-center text-white font-['Press_Start_2P'] animate-pulse">
            Loading problems...
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="text-center text-white/60 font-['Outfit'] text-lg py-10">
            Set 2 problem statements will be announced soon.
          </div>
        )}

        <m.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          layout
        >
          {projects.map((project, index) => (
            <ProjectCard
              key={project._id || index}
              title={project.title}
              description={project.details}
              isOpen={activeId === (project._id || index)}
              onClick={() => handleCardClick(project._id || index)}
            />
          ))}
        </m.div>
      </div>
    </Wrapper>
  );
};

export default Set2;
