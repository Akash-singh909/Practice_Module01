import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import PageWrapper from "../ui/PageWrapper";
import About from "../about/about.jsx";
import { apiUrl } from "../../config/api";

const DEFAULT_INFO = {
  title: "CODEBUG Hackathon",
  short_details:
    "Inter-College 16 hour Hackathon showcasing innovative solutions and tech talents from across the country",
  date_time: null,
};

const VENUE = {
  name: "Sahyog College, Thane",
  mapUrl:
    "https://www.google.com/maps/place/Sahyog+College+of+Hotel+%26+Tourism+Management+College+in+Thane/@19.1944142,72.9777697,17z",
};

const QUICK_LINKS = [
  { to: "/events", label: "Event Stages", icon: "🗓️" },
  { to: "/guidelines", label: "Guidelines", icon: "📋" },
  { to: "/problem-statements", label: "Problem Statements", icon: "💡" },
  { to: "/judges", label: "Judge Panel", icon: "⚖️" },
];

function formatEventDate(value) {
  if (!value) return null;
  // The admin panel may store "dd/mm/yyyy" (same rule as the Home page countdown: 10:00 AM start)
  const ddmmyyyy =
    typeof value === "string" && value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const date = ddmmyyyy
    ? new Date(
        Number(ddmmyyyy[3]),
        Number(ddmmyyyy[2]) - 1,
        Number(ddmmyyyy[1]),
        10,
        0,
        0,
      )
    : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return {
    iso: date.toISOString(),
    date: date.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
    }),
    isPast: date.getTime() < Date.now(),
  };
}

const Fact = ({ label, children }) => (
  <div className="bg-[#0b0b1e]/90 border border-[#5c6eea] p-5 shadow-[3px_3px_0_#ce4df0]">
    <dt className="text-[#a9e93f] font-['Outfit'] text-sm uppercase tracking-widest mb-2">
      {label}
    </dt>
    <dd className="text-white font-['Outfit'] text-lg md:text-xl leading-snug">
      {children}
    </dd>
  </div>
);

const Info = () => {
  const [info, setInfo] = useState(DEFAULT_INFO);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    document.title = "Information Details | CodeBug Hackathon";
    const controller = new AbortController();

    fetch(apiUrl("/website-data/get"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.data) {
          setInfo({
            title: data.data.title || DEFAULT_INFO.title,
            short_details:
              data.data.short_details || DEFAULT_INFO.short_details,
            date_time: data.data.date_time || null,
          });
        }
        setStatus("ready");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setStatus("error");
      });

    return () => controller.abort();
  }, []);

  const when = formatEventDate(info.date_time);

  return (
    <PageWrapper className="pt-24 pb-16 min-h-screen">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-16">
        {/* ---------- Event overview ---------- */}
        <m.section
          aria-labelledby="info-heading"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center flex flex-col items-center gap-5"
        >
          <p className="text-[#a9e93f] font-['Outfit'] text-sm md:text-lg tracking-[0.3em] uppercase">
            Information Details
          </p>
          <h1
            id="info-heading"
            className="text-3xl sm:text-4xl md:text-6xl text-[#ce4df0] font-['Outfit'] uppercase leading-tight"
          >
            {info.title}
          </h1>
          <p className="text-white/80 font-['Outfit'] text-lg md:text-2xl max-w-3xl leading-relaxed">
            {info.short_details}
          </p>
          {status === "error" && (
            <p role="status" className="text-red-400 font-['Outfit']">
              Live event details could not be loaded. Showing general
              information.
            </p>
          )}
        </m.section>

        {/* ---------- Key facts ---------- */}
        <section
          aria-labelledby="facts-heading"
          className="flex flex-col gap-6"
        >
          <h2
            id="facts-heading"
            className="text-2xl md:text-3xl text-white font-['Outfit'] uppercase tracking-wider"
          >
            At a glance
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Fact label="Date">
              {when ? (
                <time dateTime={when.iso}>{when.date}</time>
              ) : (
                "To be announced"
              )}
            </Fact>
            <Fact label="Start time">
              {when ? (
                <time dateTime={when.iso}>{when.time}</time>
              ) : (
                "To be announced"
              )}
            </Fact>
            <Fact label="Venue">
              <a
                href={VENUE.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#5c6eea] underline-offset-4 hover:text-[#a9e93f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a9e93f]"
              >
                {VENUE.name} ↗
                <span className="sr-only">
                  {" "}
                  (opens Google Maps in a new tab)
                </span>
              </a>
            </Fact>
            <Fact label="Team size">Up to 4 members (1 leader + 3)</Fact>
          </dl>
        </section>

        {/* ---------- Quick links ---------- */}
        <nav aria-labelledby="explore-heading" className="flex flex-col gap-6">
          <h2
            id="explore-heading"
            className="text-2xl md:text-3xl text-white font-['Outfit'] uppercase tracking-wider"
          >
            Explore
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {QUICK_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="flex items-center justify-between gap-3 h-full bg-[#0b0b1e]/80 border-2 border-[#5c6eea] px-5 py-4 text-white font-['Outfit'] text-lg uppercase tracking-wider hover:border-[#a9e93f] hover:text-[#a9e93f] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a9e93f]"
                >
                  <span>
                    <span aria-hidden="true" className="mr-2">
                      {link.icon}
                    </span>
                    {link.label}
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="text-center mt-2">
            <Link
              to="/register"
              className="inline-block border-2 border-[#5c6eea] bg-[#ce4df0] text-white font-['Outfit'] text-lg md:text-xl uppercase tracking-wider px-8 py-3 shadow-[4px_4px_0_#5c6eea] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#5c6eea] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a9e93f]"
            >
              Register your team
            </Link>
          </div>
        </nav>

        {/* ---------- About (from the About Us collection) ---------- */}
        <section aria-label="About CodeBug">
          <About embedded />
        </section>
      </div>
    </PageWrapper>
  );
};

export default Info;
