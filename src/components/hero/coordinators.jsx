import React, { useState, useEffect } from "react";
import "./convener.css";
import { API_BASE_URL } from "../../config/api";

const Coordinators = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/website-data/section/get-all`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "developers" })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) setItems(data.data);
      })
      .catch(err => console.error(err));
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
              <h1 className="convener-position">
                {dev.role}
              </h1>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
};

export default Coordinators;
