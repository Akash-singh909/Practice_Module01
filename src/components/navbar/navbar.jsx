import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import "./navbar.css";
import { FaInstagram, FaYoutube } from "react-icons/fa";
import { ReactComponent as Grid } from "../../assets/navgrid.svg";
import ReactGA from "react-ga";

// Website pages (real routes)
const PAGE_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/events", label: "Events" },
  { to: "/guidelines", label: "Guidelines" },
  { to: "/problem-statements", label: "Problem Statements", short: "Problems" },
  { to: "/info", label: "Info" },
  { to: "/support", label: "Support" },
];

// Sections on the Home page
const SECTION_LINKS = [
  { id: "#schedule", label: "Schedule" },
  { id: "#faqs", label: "FAQs" },
  { id: "#contact", label: "Contact" },
];

const track = (category, label) => {
  try {
    ReactGA.event({ category, action: "click", label });
  } catch {
    /* analytics unavailable */
  }
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Scroll to a Home-page section when arriving with a #hash (e.g. /#faqs)
  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return undefined;
    const timer = setTimeout(() => {
      document
        .querySelector(location.hash)
        ?.scrollIntoView({ behavior: "smooth" });
    }, 300);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  const openExternal = (label, url) => {
    track("Social Icon", label);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const goToSection = (id) => {
    track("Button", `${id} - Navbar`);
    setMenuOpen(false);
    if (location.pathname !== "/") {
      navigate(`/${id}`);
      return;
    }
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const goTo = (path, label) => {
    track("Button", label);
    navigate(path);
  };

  const pageLinkClass = ({ isActive }) =>
    `nav-item${isActive ? " active" : ""}`;

  return (
    <React.Fragment>
      {/* ---------- Desktop ---------- */}
      <header className="parent sticky top-0 z-50">
        <nav className="components" aria-label="Main navigation">
          <div className="title">
            <NavLink to="/" className="title-link" aria-label="CodeBug home">
              <img
                src="/images/codebug-192.webp"
                className="logo"
                width="192"
                height="189"
                alt=""
              />
              CODEBUG
            </NavLink>
            <div className="socials">
              <div className="insta">
                <button
                  type="button"
                  className="social-icon-button"
                  onClick={() =>
                    openExternal(
                      "Instagram",
                      "https://www.instagram.com/sahyog_college_it?igsh=MXc2YWFjYzR3MGV5Yg==",
                    )
                  }
                  aria-label="CodeBug on Instagram"
                >
                  <FaInstagram aria-hidden="true" />
                </button>
              </div>

              <div className="yt">
                <button
                  type="button"
                  className="social-icon-button"
                  onClick={() =>
                    openExternal(
                      "Youtube",
                      "https://www.youtube.com/@SahyogCollege",
                    )
                  }
                  aria-label="Sahyog College on YouTube"
                >
                  <FaYoutube aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <ul className="nav-list">
            {PAGE_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className={pageLinkClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
            {SECTION_LINKS.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  className="nav-item"
                  onClick={() => goToSection(link.id)}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="last">
            <button
              type="button"
              className="leader-login-nav"
              onClick={() => goTo("/leader-login", "leader_login")}
            >
              Leader Login
            </button>
            <button
              type="button"
              className="register"
              onClick={() => goTo("/register", "register")}
            >
              Register
            </button>
          </div>
        </nav>
      </header>

      {/* ---------- Mobile / tablet ---------- */}
      <header className="main-navbar-mobile sticky top-0 z-50">
        <nav
          className={`parent-navbar-mobile${menuOpen ? " navbar-open-mobile" : ""}`}
          aria-label="Main navigation"
        >
          <div className="components-mobile">
            <NavLink to="/" className="title-mobile" aria-label="CodeBug home">
              <img
                src="/images/codebug-192.webp"
                width="30"
                height="30"
                alt=""
              />
              CODEBUG
            </NavLink>
            <div className="last-mobile">
              <button
                type="button"
                className="leader-login-mobile"
                onClick={() => goTo("/leader-login", "leader_login")}
              >
                Login
              </button>
              <button
                type="button"
                className="register-mobile"
                onClick={() => goTo("/register", "register")}
              >
                Register
              </button>
              <button
                type="button"
                className="navbar-menu-mobile"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => {
                  track("Menu", "Mobile Menu Grid");
                  setMenuOpen((open) => !open);
                }}
              >
                <Grid aria-hidden="true" focusable="false" />
              </button>
            </div>
          </div>

          <div
            id="mobile-menu"
            className={`navbar-open${menuOpen ? "" : " navbar-close-mobile"}`}
          >
            <ul>
              {PAGE_LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={pageLinkClass}
                  >
                    {link.short || link.label}
                  </NavLink>
                </li>
              ))}
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    className="nav-item"
                    onClick={() => goToSection(link.id)}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>
    </React.Fragment>
  );
};

export default Navbar;
