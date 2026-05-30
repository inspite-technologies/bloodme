// ...existing code...
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Dashboard from "./components/Dashboard";
import BloodDonationLogin from "./components/LoginScreen";

export default function App() {
  // accept either key set by LoginScreen
  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<BloodDonationLogin />} />
        <Route
          path="/dashboard"
          element={
            isLoggedIn ? <Dashboard /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/"
          element={
            <Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
