import React, { useState, useEffect } from "react";
import { ReactComponent as LaunchLink } from "../../assets/link-launch.svg";
import "./sponsors.css";
import Contact from "./contact";
import Faqs from "./faqs";
import Convener from "./convener";
import Coordinators from "./coordinators";
import { fetchWebsiteSection } from "../../services/websiteDataApi";

const Sponsors = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;

    fetchWebsiteSection("sponsors")
      .then((items) => {
        if (!cancelled) setItems(items);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Unable to load sponsors:", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <React.Fragment>
      <div className="parent-sponsors">
        <h1 className="sponsors-title" style={{ position: "relative" }}>
          Sponsor
          <img src="/images/rrr.webp" alt="arrow-logo" />
        </h1>
        <img
          src="/gifs/roadmap_cat.webp"
          alt="Pixel Cat"
          width="140"
          height="129"
          loading="lazy"
          decoding="async"
          className="absolute top-0 right-4 w-20 md:top-[-1vh] md:left-[40vw] md:w-[100px] pointer-events-none image-pixelated"
        />
        <div className="sponsors-container">
          {items.length > 0 ? (
            items.map((item) => (
              <div
                className="sponsors-border"
                key={item._id}
                onClick={() => window.open(item.details, "_blank")}
              >
                {item.photo_url ? (
                  <img
                    src={item.photo_url}
                    alt={item.name}
                    style={{ maxWidth: "100%", maxHeight: "50px" }}
                  />
                ) : (
                  <h1 className="sponsor-title" style={{ fontSize: "2vw" }}>
                    {item.name}
                  </h1>
                )}
                <LaunchLink className="link-launch-icon" />
              </div>
            ))
          ) : (
            <div className="sponsors-border">
              <h1 className="sponsor-title" style={{ fontSize: "2vw" }}>
                Sponsor Logo Here
              </h1>
              <LaunchLink className="link-launch-icon" />
            </div>
          )}
        </div>
        <Faqs />
        <Contact />
        <Convener />
        <Coordinators />
      </div>
    </React.Fragment>
  );
};

export default Sponsors;
