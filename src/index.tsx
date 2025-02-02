import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import Stats from "./Stats";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path={`${window.location.pathname}/`} element={<App />} />
        <Route path={`${window.location.pathname}/stats`} element={<Stats />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
