import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    }).then((registration) => {
      // SW registered successfully
      registration.onupdatefound = () => {
        const registeringSW = registration.installing;
        registeringSW.onstatechange = () => {
          // If the newly installed SW is active, it means
          // the previous SW was replaced.
          if (registeringSW.state === "activated") {
            // At this point the old SW (if any) has been
            // replaced and its caches can be safely cleaned.
          }
        };
      };
    }).catch((err) => {
      // SW registration failed
      console.error("Service worker registration failed: ", err);
    });
  });
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
