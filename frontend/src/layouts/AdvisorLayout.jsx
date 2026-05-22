import {NavLink, Outlet, useNavigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {LayoutDashboard, Users, Bell, LogOut, UserCog, Zap} from "lucide-react";
import {advisorAlerts} from "../data/mockData";

const navItems = [
  {to: "/advisor/dashboard", icon: LayoutDashboard, label: "Dashboard"},
  {to: "/advisor/students", icon: Users, label: "My Students"},
  {to: "/advisor/alerts", icon: Bell, label: "Academic Reports"},
];

export default function AdvisorLayout() {
  const {user, logout} = useAuth();
  const navigate = useNavigate();
  const unread = advisorAlerts.filter((a) => !a.read).length;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary bg-grid-pattern">
      <aside className="w-64 shrink-0 flex flex-col border-r border-bg-border bg-bg-secondary">
        <div className="px-6 py-5 border-b border-bg-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent-purple flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-text-primary text-lg tracking-tight">
              AcadEx
            </span>
          </div>
        </div>

        <div className="px-4 py-4 border-b border-bg-border">
          <div className="flex items-center gap-3 p-3 bg-bg-elevated rounded-xl">
            <div className="w-9 h-9 rounded-full bg-accent-purple/20 border border-accent-purple/30 flex items-center justify-center shrink-0">
              <UserCog size={16} className="text-accent-purple" />
            </div>
            <div className="min-w-0">
              <p className="text-text-primary text-sm font-display font-semibold truncate">
                {user?.name}
              </p>
              <p className="text-text-secondary text-xs font-mono">Advisor</p>
            </div>
          </div>
        </div>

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

        <div className="px-3 py-4 border-t border-bg-border">
          <button onClick={handleLogout} className="nav-item w-full text-left">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8 page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
