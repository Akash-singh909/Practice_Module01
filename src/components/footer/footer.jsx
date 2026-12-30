import React from "react";
import "./footer.css";
import { ReactComponent as Copyright } from "../../assets/copyright.svg";
const footer = () => {
  const developedBy = () => {
    window.open(
      "https://www.linkedin.com/in/jitesh-patil-64285027a/",
      "_blank",
    );
  };
  return (
    <React.Fragment>
      <div className="parent-footer">
        <p className="copyright">
          Copyrights
          <Copyright className="copyright-icon" />
          2026-2027 - {"All Rights Reserved."}
        </p>
        <p className="copyright">
          Developed & Maintained by{" "}
          <span onClick={developedBy} style={{ cursor: "pointer" }}>
            Sahyog College
          </span>
        </p>
      </div>
    </React.Fragment>
  );
};

export default footer;
