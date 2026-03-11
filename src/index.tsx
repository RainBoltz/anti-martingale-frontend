import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./components/App";
import Stats from "./components/Stats";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path={`/`} element={<App />} />
        <Route path={`/stats`} element={<Stats />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
