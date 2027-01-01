import React, { useState, useEffect } from "react";
import "./convener.css";
import { fetchWebsiteSection } from "../../services/websiteDataApi";

const Convener = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;

    fetchWebsiteSection("conveners")
      .then((items) => {
        if (!cancelled) setItems(items);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Unable to load conveners:", error);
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
          <h1 className="convener-title-name">Convener</h1>
        </div>

        <div className="convener-container">
          {items.map((convener) => (
            <div className="convener-card" key={convener._id}>
              <img
                className="convener-card-image"
                src={convener.photo_url || "/images/default_user.png"} // fallback image
                alt={convener.name}
              />
              <h1 className="convener-name"> {convener.name}</h1>
              <h1 className="convener-position">{convener.role}</h1>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
};

export default Convener;
