
import {
  LayoutDashboard,
  Building2,
  Bot,
  Package,
  CreditCard,
  ChartNoAxesCombined,
  PhoneCall,
  Settings,
  Headphones,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useState } from "react";
import { logout } from "../utils/logout";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["super_admin", "finance", "support"],
  },
  {
    name: "Organizations",
    path: "/organizations",
    icon: Building2,
    roles: ["super_admin", "support"],
  },
  {
    name: "AI Agents",
    path: "/agents",
    icon: Bot,
    roles: ["super_admin", "support"],
  },
  {
    name: "Packages",
    path: "/packages",
    icon: Package,
    roles: ["super_admin"],
  },
  {
    name: "Payments",
    path: "/payments",
    icon: CreditCard,
    roles: ["super_admin", "finance"],
  },
  {
    name: "Finance",
    path: "/finance",
    icon: ChartNoAxesCombined,
    roles: ["super_admin", "finance"],
  },
  {
    name: "Campaigns",
    path: "/campaigns",
    icon: PhoneCall,
    roles: ["super_admin", "support"],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const admin = JSON.parse(
    localStorage.getItem("admin_user") || "{}"
  );

  const role = admin.role || "support";

  const visibleMenuItems = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  return (
    <aside
      className={`${
        collapsed ? "w-20" : "w-64"
      } min-h-screen bg-slate-950 text-white
      flex flex-col transition-all duration-300`}
    >
      <div className="h-20 flex items-center justify-between px-5 border-b border-slate-800">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 rounded-xl p-2">
              <Headphones size={22} />
            </div>

            <div>
              <h1 className="font-bold text-lg">
                Call Force
              </h1>

              <p className="text-xs text-slate-400">
                AI Platform
              </p>
            </div>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white"
        >
          {collapsed ? (
            <ChevronRight size={20} />
          ) : (
            <ChevronLeft size={20} />
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="px-4 py-4 border-b border-slate-800">
          <p className="text-sm font-semibold">
            {admin.name || "Admin"}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            {admin.email || "admin@example.com"}
          </p>

          <span className="inline-block mt-2 rounded-md bg-indigo-500/20 px-2 py-1 text-xs text-indigo-300">
            {role.replace("_", " ").toUpperCase()}
          </span>
        </div>
      )}

      <nav className="flex-1 px-3 py-6 space-y-2">
        {!collapsed && (
          <p className="text-xs uppercase text-slate-500 px-3 mb-4">
            Main Menu
          </p>
        )}

        {visibleMenuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.name : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl
                transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} />

              {!collapsed && (
                <span className="text-sm font-medium">
                  {item.name}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {role === "super_admin" && (
        <div className="p-3 border-t border-slate-800">
          <NavLink
            to="/settings"
            title={collapsed ? "Settings" : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl
              ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Settings size={20} />

            {!collapsed && (
              <span className="text-sm">Settings</span>
            )}
          </NavLink>
        </div>
      )}

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={logout}
          title={collapsed ? "Logout" : undefined}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl
          text-red-400 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={20} />

          {!collapsed && (
            <span className="text-sm font-medium">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
