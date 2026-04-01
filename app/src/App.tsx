import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";

function Placeholder({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold">{name}</h1>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/build" element={<Placeholder name="Wizard" />} />
        <Route path="/summary" element={<Placeholder name="Summary" />} />
      </Routes>
    </BrowserRouter>
  );
}
