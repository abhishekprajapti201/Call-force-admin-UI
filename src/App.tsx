import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "./layouts/AdminLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Organizations from "./pages/Organizations";
import OrganizationDetails from "./pages/OrganizationDetails";
import Agents from "./pages/Agents";
import Packages from "./pages/Packages";
import Payments from "./pages/Payments";
import Finance from "./pages/Finance";
import Campaigns from "./pages/Campaigns";
import ProtectedRoute from "./components/ProtectedRoute";
import CampaignDetails from "./pages/CampaignDetails";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}> 
      <Route element={<AdminLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/organizations" element={<Organizations />} />
        <Route path="/organizations/:id" element={<OrganizationDetails />} />
        <Route path="/campaigns/:id" element={<CampaignDetails />} />
        <Route path="/agents" element={<Agents />} />

        <Route path="/packages" element={<Packages />} />

        <Route path="/payments" element={<Payments />} />

        <Route path="/finance" element={<Finance />} />

        <Route path="/campaigns" element={<Campaigns />} />
      </Route>
      </Route> 

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
