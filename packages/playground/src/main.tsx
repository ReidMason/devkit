import { StrictMode, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

type DemoModule = { default: ComponentType; title: string };

const demos = Object.entries(import.meta.glob<DemoModule>("./demos/*.tsx", { eager: true }))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, mod]) => mod);

function App() {
  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="mx-auto grid max-w-6xl gap-8">
        <h1 className="text-2xl font-bold">UI playground</h1>
        {demos.map(({ default: Demo, title }) => (
          <Demo key={title} />
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
