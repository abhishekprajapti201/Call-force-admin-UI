
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
} from "lucide-react";

export default function Header() {
  return (
    <header className="h-20 bg-white border-b border-slate-200
      flex items-center justify-between px-8">

      <div className="flex items-center gap-4">
        <button className="lg:hidden">
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Admin Panel
          </h2>

          <p className="text-xs text-slate-500">
            Manage your AI calling platform
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">

        <div className="hidden md:flex items-center gap-2
          bg-slate-100 px-4 py-2 rounded-xl">

          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm w-40"
          />
        </div>

        <button className="relative">
          <Bell size={22} className="text-slate-600" />

          <span className="absolute -top-1 -right-1
            bg-red-500 text-white text-xs
            rounded-full w-4 h-4 flex items-center justify-center">
            3
          </span>
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100
            text-indigo-700 font-bold flex items-center justify-center">
            AP
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Admin User
            </p>

            <p className="text-xs text-slate-500">
              Super Admin
            </p>
          </div>

          <ChevronDown size={18} className="text-slate-500" />
        </div>
      </div>
    </header>
  );
}
