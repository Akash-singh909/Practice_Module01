import "./hero.css";
import React, { useEffect, useState, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import ReactGA from "react-ga";
import KeyboardDoubleArrowRightSharpIcon from "@mui/icons-material/KeyboardDoubleArrowRightSharp";
import { motion, useScroll, useTransform } from "framer-motion";
import VanillaTilt from "vanilla-tilt";
import Footer from "../footer/footer.jsx";
import { ReactComponent as Calender } from "../../assets/calender.svg";
import { ReactComponent as Info } from "../../assets/info.svg";
import { ReactComponent as Location } from "../../assets/location.svg";
import { ReactComponent as ArrowRightWhite } from "../../assets/arrow-right-white.svg";
import { ReactComponent as ArrowRightBlack } from "../../assets/arrow-right-black.svg";
import CountdownTimer from "./CountdownTimer";
import { API_BASE_URL } from "../../config/api";

// Lazy Load Heavy Components
const Agenda = React.lazy(() => import("./agenda"));
const Schedule = React.lazy(() => import("./schedule"));
const Sponsors = React.lazy(() => import("./sponsors"));
const PixelSnow = React.lazy(() => import("../ui/PixelSnow"));

const Hero = () => {
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [registrationStatusLoaded, setRegistrationStatusLoaded] =
    useState(false);
  const [enablePixelSnow, setEnablePixelSnow] = useState(false);
  const [websiteInfo, setWebsiteInfo] = useState({
    title: "CODEBUG Hackathon",
    short_details:
      "Inter-College 16 hour Hackathon showcasing innovative solutions and tech talents from across the country",
  });

  useEffect(() => {
    fetch(`${API_BASE_URL}/website-data/get`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setWebsiteInfo({
            title: data.data.title || "CODEBUG Hackathon",
            short_details:
              data.data.short_details ||
              "Inter-College 16 hour Hackathon showcasing innovative solutions and tech talents from across the country",
          });
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/team/registration-status`, { cache: "no-store" })
      .then((res) => res.json())
      .then((result) => {
        if (!cancelled)
          setRegistrationOpen(Boolean(result?.success && result?.data?.open));
      })
      .catch((error) => {
        console.error("Unable to check registration status:", error);
        if (!cancelled) setRegistrationOpen(false);
      })
      .finally(() => {
        if (!cancelled) setRegistrationStatusLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );

    const updatePixelSnow = () => {
      setEnablePixelSnow(mediaQuery.matches);
    };

    updatePixelSnow();

    mediaQuery.addEventListener("change", updatePixelSnow);

    return () => {
      mediaQuery.removeEventListener("change", updatePixelSnow);
    };
  }, []);

  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);

  const handleRegisterClick = () => {
    if (!registrationOpen || !registrationStatusLoaded) return;
    ReactGA.event({
      category: "Button",
      action: "click",
      label: "register",
    });
    navigate("/register");
  };
  const handleCardClicks = (card) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: `${card}`,
    });
    if (card.startsWith("http")) {
      window.open(card, "_blank");
    } else {
      navigate(card);
    }
  };

  useEffect(() => {
    // Defer Tilt init to avoid blocking main thread on mount
    const timeoutId = setTimeout(() => {
      // Skip tilt on touch devices for better performance
      if (window.matchMedia("(hover: none)").matches) return;

      const elements = document.querySelectorAll(".anim");
      VanillaTilt.init(elements, {
        max: 10,
        speed: 400,
        gyroscope: false, // Disable gyroscope to save battery/perf on mobile if logic mistakenly runs
      });
    }, 1000);

    return () => {
      clearTimeout(timeoutId);
      const elements = document.querySelectorAll(".anim");
      elements.forEach((el) => el.vanillaTilt?.destroy());
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 10,
      },
    },
  };

  return (
    <React.Fragment>
      <div className="parent_hero overflow-hidden relative">
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: -1,
          }}
        >
          {enablePixelSnow && (
            <Suspense fallback={null}>
              <PixelSnow color="#5c6eea" />
            </Suspense>
          )}
        </div>

        <img
          src="/gifs/rabbit.gif"
          alt="Pixel Rabbit"
          loading="lazy"
          className="hidden md:block absolute md:top-[8%] md:left-[25%] md:w-[150px] z-20 pointer-events-none image-pixelated scale-x-[-1]"
        />

        <div
          className="tag-hero-mobile"
          style={{ opacity: 0, pointerEvents: "none" }}
        >
          <img
            src="/images/codebug.jpg"
            alt="codebug logo"
            width="40vw"
            className="hero-srm-logo"
            loading="lazy"
          />
          <div className="tag">
            <div></div>
            Sahyog College
          </div>
          <img
            src="/images/sayog.png"
            alt="sahyog logo"
            width="60vw"
            className="hero-srmvec-logo"
            loading="lazy"
          />
        </div>

        {/* ----------------------- Page 1 ------------------------- */}
        <section className="column relative z-10">
          <div className="left_side">
            <motion.div
              style={{ y: y1 }}
              className="curve absolute z-[-1]"
            ></motion.div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="title1"
            >
              <motion.span variants={itemVariants} className="hackathon">
                {websiteInfo.title}
              </motion.span>
              <br />
              <motion.p
                variants={itemVariants}
                className="description"
                dangerouslySetInnerHTML={{ __html: websiteInfo.short_details }}
              />
            </motion.div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ delay: 0.5, type: "spring" }}
              className="register_now"
              onClick={handleRegisterClick}
              role="button"
              aria-disabled={!registrationOpen || !registrationStatusLoaded}
              style={
                !registrationOpen || !registrationStatusLoaded
                  ? {
                      opacity: 0.65,
                      cursor: "not-allowed",
                      borderColor: "#777",
                      boxShadow: "none",
                    }
                  : undefined
              }
            >
              <div>
                <a>
                  {!registrationStatusLoaded
                    ? "CHECKING REGISTRATION..."
                    : registrationOpen
                      ? "REGISTER NOW"
                      : "REGISTRATION CLOSED"}
                </a>
              </div>
              {registrationOpen && registrationStatusLoaded && (
                <div>
                  <KeyboardDoubleArrowRightSharpIcon style={{ fontSize: 35 }} />
                </div>
              )}
            </motion.div>

            {/* Countdown Component */}
            <CountdownTimer />
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="right_side"
          >
            {/* -------------------------- Column 1 * ---------------------------------- */}

            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              className="col1"
            >
              <h3 className="text">
                <div>
                  <div>
                    <div> 8</div> <div> th</div>{" "}
                  </div>{" "}
                  September
                </div>
                <Calender className="calender-icon" />
              </h3>
              <p
                className="text2"
                onClick={() => handleCardClicks("/guidelines")}
                role="link"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCardClicks("/guidelines")
                }
              >
                Guidelines <ArrowRightWhite className="arrow-right-icon" />
              </p>
              <p
                className="text3"
                onClick={() => handleCardClicks("/events")}
                role="link"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCardClicks("/events")
                }
              >
                Events <ArrowRightWhite className="arrow-right-icon" />
              </p>
            </motion.div>

            {/* -------------------------- Column 2 * ---------------------------------- */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              className="col2"
            >
              <h3 className="text4">
                Information Details <Info className="info-icon" />
              </h3>
              <p
                className="text5"
                onClick={() => handleCardClicks("/info")}
                role="link"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCardClicks("/info")
                }
              >
                Event Info &amp; About
                <ArrowRightWhite className="arrow-right-icon" />
              </p>
              <p
                className="text6"
                onClick={() => handleCardClicks("/judges")}
                role="link"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCardClicks("/judges")
                }
              >
                Judge Panel
                <ArrowRightWhite className="arrow-right-icon" />
              </p>
            </motion.div>
            {/* -------------------------- Column 3 * ---------------------------------- */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              className="col3"
            >
              <div className="flex justify-items-start">
                <h3 className="text7">Problem Statements</h3>
              </div>
              <p
                className="text8"
                onClick={() => handleCardClicks("/problem-statements")}
                role="link"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleCardClicks("/problem-statements")
                }
              >
                View Set 1 &amp; Set 2{" "}
                <ArrowRightBlack className="arrow-right-icon" />
              </p>
            </motion.div>
            {/* -------------------------- Column 4  ---------------------------------- */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              className="col4"
              onClick={() =>
                window.open(
                  "https://www.google.com/maps/place/Sahyog+College+of+Hotel+%26+Tourism+Management+College+in+Thane+%7C+Tourism+%26+Aviation+Management+%7C+BA+Travel+%26+Tourism+College/@19.1944192,72.9751948,828m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3be7b93b00000001:0xdb2b2d6c931de5d4!8m2!3d19.1944142!4d72.9777697!16s%2Fg%2F11t_ltm3f1?entry=tts&g_ep=EgoyMDI1MDEyOS4xIPu8ASoASAFQAw%3D%3D",
                )
              }
            >
              <h3 className="text10">
                Venue <Location className="location-icon" />
              </h3>
              <div className="flex flex-col ">
                <p className="text-white pt-[2vh] text-[1vw] venue-text-mobile">
                  Sahyog College of Management Studies
                </p>
                <div className="round"></div>
              </div>
            </motion.div>
            {/* -------------------------- Column 5  ---------------------------------- */}
            <div className="col5 "></div>
            {/* -------------------------- Column 6  ---------------------------------- */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -5 }}
              className="col6"
            >
              <h3 className="text13">
                Organized By
                <div className="flex justify-center items-center gap-1"></div>
              </h3>
              <div className="flex items-start justify-between flex-col">
                <p className="text14">Sahyog College</p>
                <p className="text15">Cultural Committee</p>
                <div className="round2"></div>
              </div>
            </motion.div>
          </motion.div>
        </section>
        {/* -------------------------- Page 2 -------------------------- */}
      </div>
      <div className="content-background">
        <Suspense fallback={<div className="h-screen"></div>}>
          <Agenda />
          <div className="bg-sep"></div>
          <Schedule />
          <div className="bg-sep"></div>
          <Sponsors />
          <div className="bg-sep"></div>
          <Footer />
        </Suspense>
      </div>
    </React.Fragment>
  );
};

export default Hero;
