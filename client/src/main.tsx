import { createRoot } from "react-dom/client";
import { installDemoBackend } from "./demo/backend";
import App from "./App";
import "./index.css";

installDemoBackend();
createRoot(document.getElementById("root")!).render(<App />);
