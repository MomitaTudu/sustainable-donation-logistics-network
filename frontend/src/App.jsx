import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx"
import Home from "./pages/Home.jsx";
import Activity from "./pages/Activity.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import SignInRedirect from "./components/SignInRedirect.jsx";
import Register from "./pages/Register.jsx";
import RegisterNgo from "./pages/RegisterNgo.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Profile from "./pages/Profile.jsx";
import Dashboard from "./pages/dashboards/Dashboard.jsx";
import NotFound from "./pages/NotFound.jsx";


export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* public */}
        <Route path="/" element={<Home />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<SignInRedirect />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/ngo" element={<RegisterNgo />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset/:uid/:token" element={<ResetPassword />} />

        {/* signed-in only */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};
