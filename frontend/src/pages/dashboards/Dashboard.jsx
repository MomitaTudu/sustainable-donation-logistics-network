import { useAuth } from "../../context/AuthContext.jsx";
import DonorDashboard from "./DonorDashboard.jsx";
import NgoDashboard from "./NgoDashboard.jsx";
import VolunteerDashboard from "./VolunteerDashboard.jsx";
import AdminDashboard from "./AdminDashboard.jsx";

const SCREENS = {
  donor: DonorDashboard,
  ngo: NgoDashboard,
  volunteer: VolunteerDashboard,
  admin: AdminDashboard,
};

/** One URL (/dashboard), a different screen for each role. */
export default function Dashboard() {
  const { user } = useAuth();
  const Screen = SCREENS[user.role] || DonorDashboard;
  return <Screen />;
}
