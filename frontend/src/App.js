import { BrowserRouter, Routes, Route } from "react-router-dom";
import TaskDashboard from "./pages/TaskDashboard";
import "./App.css";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TaskDashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;