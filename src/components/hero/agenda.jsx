import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import "./agenda.css";
import { API_BASE_URL } from "../../config/api";

const Agenda = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/website-data/section/get-all`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "agenda" }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setItems(data.data);
      })
      .catch((err) => console.error(err));
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2, // Stagger effect
      },
    },
  };

  const cardVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12,
      },
    },
  };

  return (
    <React.Fragment>
      <div className="section2">
        <div className="agenda" id="agenda">
          <div className="title2" style={{ position: "relative" }}>
            <img src="/images/rrr.webp" alt="arrow-logo" />
            <h1 className="title-name">Agenda</h1>
          </div>

          <img
            src="/gifs/owl.gif"
            alt="Pixel Owl"
            className="hidden md:block absolute md:top-10 md:right-10 md:w-36 z-20 pointer-events-none image-pixelated scale-x-[-1]"
          />

          <motion.div
            className="agenda-cards-row"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {items.map((item) => (
              <motion.div
                key={item._id}
                className="agenda-card"
                variants={cardVariants}
                whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              >
                <div className="agenda-card-title">{item.title}</div>
                <div
                  className="agenda-card-text"
                  dangerouslySetInnerHTML={{ __html: item.details }}
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default Agenda;
