import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import D1Page from "./d1/D1";
import "./styles.css";

// ?design=d1 opens the D1 design session page instead of the story prototype.
const design = new URLSearchParams(window.location.search).get("design");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {design === "d1" ? <D1Page /> : <App />}
  </StrictMode>,
);
