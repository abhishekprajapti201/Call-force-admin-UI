
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">

      <Sidebar />

      <div className="flex-1 min-w-0">

        <Header />

        <main className="p-6 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
