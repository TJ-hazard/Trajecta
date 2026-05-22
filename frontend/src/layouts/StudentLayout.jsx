import {NavLink, Outlet, useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  Bell,
  LogOut,
  GraduationCap,
  ChevronRight,
  Zap,
  Calculator,
} from "lucide-react";
import {alertsData} from "../data/mockData";

const navItems = [
  {to: "/student/dashboard", icon: LayoutDashboard, label: "Dashboard"},
  {to: "/student/courses", icon: BookOpen, label: "Course Planning"},
  {to: "/student/whatif", icon: FlaskConical, label: "What-If Analysis"},
  {to: "/student/cgpa", icon: Calculator, label: "CGPA Calculator"},
  {to: "/student/history", icon: LayoutDashboard, label: "Academic history"},
  {to: "/student/attendance", icon: BookOpen, label: "Attendance records"},
  {
    to: "/student/transcript",
    icon: FlaskConical,
    label: "Transcript Generation",
  },
  {to: "/student/alerts", icon: Bell, label: "Alerts"},
];

export default function StudentLayout() {
  const {user, logout} = useAuth();
  const navigate = useNavigate();
  const unread = alertsData.filter((a) => !a.read).length;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary bg-grid-pattern">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 flex flex-col border-r border-bg-border bg-bg-secondary">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-bg-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent-blue flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-text-primary text-lg tracking-tight">
              AcadEx
            </span>
          </div>
        </div>

        {/* Student Info */}
        <div className="px-4 py-4 border-b border-bg-border">
          <div className="flex items-center gap-3 p-3 bg-bg-elevated rounded-xl">
            <div className="w-9 h-9 rounded-full bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center shrink-0">
              <GraduationCap size={16} className="text-accent-blue" />
            </div>
            <div className="min-w-0">
              <p className="text-text-primary text-sm font-display font-semibold truncate">
                {user?.name}
              </p>
              <p className="text-text-secondary text-xs font-mono">Student</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(({to, icon: Icon, label}) => (
            <NavLink
              key={to}
              to={to}
              className={({isActive}) =>
                isActive ? "nav-item-active" : "nav-item"
              }>
              <Icon size={16} />
              <span>{label}</span>
              {label === "Alerts" && unread > 0 && (
                <span className="ml-auto bg-risk-high text-white text-xs font-mono px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-bg-border">
          <button onClick={handleLogout} className="nav-item w-full text-left">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8 page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
