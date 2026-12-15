// Block Remotion capture until IBM Plex Sans and JetBrains Mono finish loading.
import { continueRender, delayRender } from "remotion";

const CSS_URL =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=block";

const FACES = [
  "400 16px 'IBM Plex Sans'",
  "500 16px 'IBM Plex Sans'",
  "600 16px 'IBM Plex Sans'",
  "700 16px 'IBM Plex Sans'",
  "400 16px 'JetBrains Mono'",
  "500 16px 'JetBrains Mono'",
  "600 16px 'JetBrains Mono'",
];

if (typeof document !== "undefined" && !document.getElementById("tutorial-fonts")) {
  const handle = delayRender("Loading tutorial fonts");
  const link = document.createElement("link");
  link.id = "tutorial-fonts";
  link.rel = "stylesheet";
  link.href = CSS_URL;
  link.onload = () => Promise.all(FACES.map((face) => document.fonts.load(face))).finally(() => continueRender(handle));
  link.onerror = () => continueRender(handle);
  document.head.appendChild(link);
}
