import React, { useState, useEffect } from "react";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import "./faqs.css";
import ReactGA from "react-ga";
import { fetchWebsiteSection } from "../../services/websiteDataApi";

const Faqs = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;

    fetchWebsiteSection("faqs")
      .then((items) => {
        if (!cancelled) setItems(items);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Unable to load FAQs:", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleArrow = (element) => {
    ReactGA.event({
      category: "Button",
      action: "click",
      label: "FAQs",
    });
    const elementVisible = element.currentTarget.querySelector(
      ".faqs-content-description",
    );
    const arrow = element.currentTarget.querySelector(".faqs-arrow");

    elementVisible.classList.toggle("faq-visible");
    arrow.classList.toggle("arrow-transform");
  };

  const styles = {
    container: {
      position: "relative",
      zIndex: "-1",
      fontSize: "2.5vw",
      transition: "all 0.3s linear",
      cursor: "pointer",
    },
  };

  if (window.innerWidth <= 768) {
    styles.container = {
      ...styles.container,
      fontSize: "5vw",
    };
  }

  return (
    <React.Fragment>
      <div id="faqs" className="parent-faqs">
        <h1 className="faqs-title">
          <img src="/images/rrr.webp" alt="arrow-logo" />
          FAQs
        </h1>

        <div className="faqs-section">
          {items.map((item) => (
            <div className="faqs-content" onClick={handleArrow} key={item._id}>
              <h1 className="faqs-content-title">
                {item.question}
                <ChevronRightIcon
                  style={styles.container}
                  className="faqs-arrow"
                />
              </h1>
              <p
                className="faqs-content-description"
                dangerouslySetInnerHTML={{ __html: item.answer }}
              />
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
};

export default Faqs;
