import React, { useState, useEffect } from "react";
import "./convener.css";
import { fetchWebsiteSection } from "../../services/websiteDataApi";

const Coordinators = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;

    fetchWebsiteSection("developers")
      .then((items) => {
        if (!cancelled) setItems(items);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Unable to load developers:", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <React.Fragment>
      <div className="parent-convener">
        <div className="convener-title">
          <img src="/images/rrr.webp" alt="" className="convener-logo" />
          <h1 className="convener-title-name">Meet The Developer</h1>
        </div>

        <div className="convener-container">
          {items.map((dev) => (
            <div className="convener-card" key={dev._id}>
              <img
                className="convener-card-image"
                src={dev.photo_url || "/images/default_user.png"}
                alt={dev.name}
              />
              <h1 className="convener-name">{dev.name}</h1>
              <h1 className="convener-position">{dev.role}</h1>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
};

export default Coordinators;
