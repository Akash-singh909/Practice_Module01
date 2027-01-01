import React from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion } from "framer-motion";
import "@fontsource-variable/outfit";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

const loadDomAnimation = () =>
  import("./motion-dom-animation.js").then((module) => module.default);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <LazyMotion features={loadDomAnimation} strict>
        <App />
      </LazyMotion>
    </BrowserRouter>
  </React.StrictMode>,
);
