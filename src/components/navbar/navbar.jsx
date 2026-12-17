import React from "react";
import { useNavigate } from "react-router-dom";
import "./navbar.css";
import {
  InstagramOutlined,
  InstagramFilled,

} from "@ant-design/icons";
import { SocialIcon } from "react-social-icons";
import { ReactComponent as Grid } from "../../assets/navgrid.svg";
import ReactGA from "react-ga";
import { motion, useScroll, useSpring } from "framer-motion";

const Navbar = () => {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const handleInsta = () => {
    ReactGA.event({
      category: "Social Icon",
      action: "click",
      label: "Instagram",
    });
    window.open("https://www.instagram.com/sahyog_college_it?igsh=MXc2YWFjYzR3MGV5Yg==");
  };

  const handleYt = () => {
    ReactGA.event({
      category: "Social Icon",
      action: "click",
      label: "Youtube",
    });
    window.open("https://www.youtube.com/@SahyogCollege");
  };


  const handleRegisterClick = () => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: "register",
    });
    navigate("/register");
  };
  const handleLeaderLoginClick = () => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: "leader_login",
    });
    navigate("/leader-login");
  };
  const handleScroll = (id) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: `${id} - Navbar`,
    });
    if (window.location.pathname != "/") {
      window.open(`/${id}`, "_self");
    }
    setTimeout(() => {
      document.querySelector(id).scrollIntoView({ behaviour: "smooth" });
    }, 200);
  };
  if (window.location.hash) handleScroll(window.location.hash);

  const handleNavMenuClick = () => {
    ReactGA.event({
      category: "Menu",
      action: "click",
      label: `Mobile Menu Grid`,
    });
    const NavVisiblility = document.querySelector(".parent-navbar-mobile");
    NavVisiblility.classList.toggle("navbar-open-mobile");

    const NavDropVisibility = document.querySelector(".navbar-open");
    NavDropVisibility.classList.toggle("navbar-close-mobile");
  };
  return (
    <React.Fragment>
      <div className="parent sticky top-0 z-50">
        <div className="components">
          <div className="title" onClick={() => window.open("/", "_self")}>
            <img src="/images/codebug.jpg" className="logo" alt="Logo" />
            CODEBUG
            <div className="socials">
              <div className="insta">
                <SocialIcon
                  onClick={handleInsta}
                  network="instagram"
                  bgColor="#ce4df0"
                  fgColor="#ffffff"
                  style={{
                    height: "3vw",
                    width: "3vw",
                  }}
                />
              </div>


              <div className="yt">
                <SocialIcon
                  onClick={handleYt}
                  network="youtube"
                  bgColor="#ce4df0"
                  fgColor="#ffffff"
                  style={{
                    height: "3vw",
                    width: "3vw",
                  }}
                />
              </div>

            </div>
          </div>

          <ul>
            <li>
              <p onClick={() => window.open("/", "_self")}>Home</p>
            </li>
            <li>
              <p onClick={() => handleScroll("#agenda")}>Agenda</p>
            </li>
            <li>
              <p onClick={() => handleScroll("#schedule")}>Schedule</p>
            </li>
            <li>
              <p onClick={() => handleScroll("#faqs")}>FAQs</p>
            </li>
            <li>
              <p onClick={() => handleScroll("#contact")}>Contact</p>
            </li>
          </ul>
          <div className="last">
            <h2 className="leader-login-nav">
              <p onClick={handleLeaderLoginClick}>Leader Login</p>
            </h2>
            <h2 className="register">
              <p onClick={handleRegisterClick}>Register</p>
            </h2>

          </div>
        </div>
      </div>

      <div className="main-navbar-mobile sticky top-0 z-50">
        <div className="parent-navbar-mobile">
          <div className="components-mobile">
            <div
              className="title-mobile"
              onClick={() => window.open("/", "_self")}
            >
              <img src="/images/codebug.jpg" width="30vw" alt="logo" />
              CODEBUG
            </div>
            <div className="last-mobile" style={{ display: 'flex', gap: '0.5rem' }}>
              <h2 className="leader-login-mobile">
                <a onClick={() => navigate("/leader-login")} className="cursor-pointer">
                  Login
                </a>
              </h2>
              <h2 className="register-mobile">
                <a onClick={() => navigate("/register")} className="cursor-pointer">
                  Register
                </a>
              </h2>
            </div>
            <Grid
              className="navbar-menu-mobile "
              onClick={handleNavMenuClick}
            />
          </div>

          <div className="navbar-open navbar-close-mobile">
            <ul>
              <li>
                <p onClick={() => window.open("/", "_self")}>Home</p>
              </li>
              <li>
                <p onClick={() => handleScroll("#agenda")}>Agenda</p>
              </li>
              <li>
                <p onClick={() => handleScroll("#schedule")}>Schedule</p>
              </li>
              <li>
                <p onClick={() => handleScroll("#faqs")}>FAQs</p>
              </li>
              <li>
                <p onClick={() => handleScroll("#contact")}>Contact</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </React.Fragment >
  );
};

export default Navbar;
