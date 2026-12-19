import React, { useState, useEffect } from "react";
import "./convener.css";
import { API_BASE_URL } from "../../config/api";

const Convener = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/website-data/section/get-all`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "conveners" }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setItems(data.data);
      })
      .catch((err) => console.error(err));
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
