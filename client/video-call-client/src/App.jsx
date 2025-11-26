import { Routes, Route } from "react-router-dom";
import RoomPage from "./screens/Room";
import CallPage from "./screens/CallPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoomPage />} />
      <Route path="/call" element={<CallPage />} />
    </Routes>
  );
}
