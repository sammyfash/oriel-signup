import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/geist";
import "./app.css";
import PaperDesk from "./paper/PaperDesk";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <PaperDesk />
    </MotionConfig>
  </StrictMode>
);
