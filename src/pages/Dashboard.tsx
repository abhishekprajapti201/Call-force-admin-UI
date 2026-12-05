
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Users,
  Bot,
  PhoneCall,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Loader2,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

interface DashboardStats {
  total_organizations: number;
  active_organizations: number;
  inactive_organizations: number;
  active_agents: number;
  total_calls: number;
  total_revenue: number;
  total_cost: number;
  total_profit: number;
}

interface MonthlyData {
  month: string;
  total_calls: number;
  revenue: number;
  cost: number;
  profit: number;
}

const currency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const numberFormat = (value: number) =>
  new Intl.NumberFormat("en-IN").format(Number(value || 0));

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");

      setStats(response.data.stats);
      setMonthlyData(response.data.monthly_chart || []);
    } catch (err) {
      console.error(err);
      setError("Dashboard data load nahi ho saka.");
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "Total Organizations",
      value: numberFormat(stats?.total_organizations || 0),
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active AI Agents",
      value: numberFormat(stats?.active_agents || 0),
      icon: Bot,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Calls",
      value: numberFormat(stats?.total_calls || 0),
      icon: PhoneCall,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Revenue",
      value: currency(stats?.total_revenue || 0),
      icon: IndianRupee,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Company Cost",
      value: currency(stats?.total_cost || 0),
      icon: TrendingDown,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Net Profit",
      value: currency(stats?.total_profit || 0),
      icon: TrendingUp,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <span className="ml-3">Dashboard loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-red-600">
        {error}
        <button
          onClick={fetchDashboard}
          className="ml-4 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Call Force AI platform overview
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {card.title}
                  </p>
                  <h2 className="mt-3 text-2xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 lg:col-span-2">
          <h2 className="mb-5 text-lg font-semibold">
            Monthly Revenue vs Company Cost
          </h2>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => currency(Number(value))} />
                <Legend />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#16a34a"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="cost"
                  name="Company Cost"
                  fill="#ef4444"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-5 text-lg font-semibold">
            Organizations Overview
          </h2>

          <div className="space-y-5">
            <div>
              <p className="text-sm text-gray-500">Active Organizations</p>
              <h3 className="mt-1 text-2xl font-bold text-green-600">
                {numberFormat(stats?.active_organizations || 0)}
              </h3>
            </div>

            <div>
              <p className="text-sm text-gray-500">Inactive Organizations</p>
              <h3 className="mt-1 text-2xl font-bold text-red-600">
                {numberFormat(stats?.inactive_organizations || 0)}
              </h3>
            </div>

            <div>
              <p className="text-sm text-gray-500">Net Profit</p>
              <h3 className="mt-1 text-2xl font-bold text-blue-600">
                {currency(stats?.total_profit || 0)}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
