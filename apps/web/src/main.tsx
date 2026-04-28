import React from "react";
import ReactDOM from "react-dom/client";
import "@kidz-learn/ui/styles.css";
import { App } from "./App";
import { registerServiceWorker } from "./offline/registerServiceWorker";

registerServiceWorker();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
