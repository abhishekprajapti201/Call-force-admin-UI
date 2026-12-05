import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Download,
  RefreshCw,
  PhoneCall,
  Wallet,
  TrendingUp,
  CircleDollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import api from "../services/api";

type CallLog = {
  id: number;
  call_id: string;
  phone_number: string;
  call_type: "inbound" | "outbound";
  status: "completed" | "failed" | "no_answer";
  duration: number;
  company_cost: string | number;
  charged_amount: string | number;
  profit: string | number;
  called_at: string;
  organization?: { id: number; name: string };
  agent?: { id: number; name: string } | null;
};

type FinanceSummary = {
  total_calls: number;
  total_cost: string | number;
  total_revenue: string | number;
  total_profit: string | number;
};

type Organization = { id: number; name: string };

const money = (value: string | number | null | undefined) =>
  `₹${Number(value ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const dateTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const statusClass: Record<CallLog["status"], string> = {
  completed: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
  no_answer: "bg-amber-100 text-amber-700",
};

export default function Finance() {
  const [records, setRecords] = useState<CallLog[]>([]);
  const [summary, setSummary] = useState<FinanceSummary>({
    total_calls: 0,
    total_cost: 0,
    total_revenue: 0,
    total_profit: 0,
  });
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    search: "",
    organization_id: "",
    status: "",
    call_type: "",
    from: "",
    to: "",
  });

  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/admin/organizations?per_page=100");
      const data = response.data?.data ?? response.data;
      setOrganizations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Unable to load organizations", err);
    }
  };

  const fetchFinance = async (nextPage = page) => {
    setLoading(true);
    setError("");
    try {
      const params: Record<string, string | number> = {
        page: nextPage,
        per_page: 15,
      };
      if (filters.organization_id) params.organization_id = filters.organization_id;
      if (filters.status) params.status = filters.status;
      if (filters.call_type) params.call_type = filters.call_type;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;

      const response = await api.get("/finance/call-logs", { params });
      const payload = response.data;
      setSummary(payload.summary ?? {
        total_calls: 0,
        total_cost: 0,
        total_revenue: 0,
        total_profit: 0,
      });

      const pagination = payload.calls ?? {};
      setRecords(pagination.data ?? []);
      setPage(pagination.current_page ?? nextPage);
      setLastPage(pagination.last_page ?? 1);
      setTotal(pagination.total ?? 0);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Finance records load nahi ho paye. API route aur login token check karein.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    fetchFinance(1);
    // Filters intentionally trigger a fresh first-page request.
  }, [filters.organization_id, filters.status, filters.call_type, filters.from, filters.to]);

  const chartData = useMemo(
    () => [
      { name: "Revenue", amount: Number(summary.total_revenue) || 0 },
      { name: "Company Cost", amount: Number(summary.total_cost) || 0 },
      { name: "Profit", amount: Number(summary.total_profit) || 0 },
    ],
    [summary],
  );

  const filteredRecords = useMemo(() => {
    const term = filters.search.trim().toLowerCase();
    if (!term) return records;
    return records.filter((item) =>
      [
        item.call_id,
        item.phone_number,
        item.organization?.name,
        item.agent?.name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [records, filters.search]);

  const exportCsv = () => {
    const headers = [
      "Call ID",
      "Organization",
      "Agent",
      "Phone",
      "Type",
      "Status",
      "Duration (sec)",
      "Company Cost",
      "Charged Revenue",
      "Profit",
      "Call Date",
    ];
    const rows = filteredRecords.map((item) => [
      item.call_id,
      item.organization?.name ?? "",
      item.agent?.name ?? "",
      item.phone_number,
      item.call_type,
      item.status,
      item.duration,
      item.company_cost,
      item.charged_amount,
      item.profit,
      item.called_at,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "finance-call-ledger.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      organization_id: "",
      status: "",
      call_type: "",
      from: "",
      to: "",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Finance & Call Ledger</h1>
          <p className="mt-1 text-sm text-gray-500">
            Call-wise cost, revenue aur profit ka overview
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => fetchFinance(page)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={exportCsv}
            disabled={!filteredRecords.length}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Calls" value={Number(summary.total_calls).toLocaleString()} icon={<PhoneCall size={20} />} color="indigo" />
        <StatCard title="Total Revenue" value={money(summary.total_revenue)} icon={<CircleDollarSign size={20} />} color="emerald" />
        <StatCard title="Company Cost" value={money(summary.total_cost)} icon={<Wallet size={20} />} color="amber" />
        <StatCard title="Net Profit" value={money(summary.total_profit)} icon={<TrendingUp size={20} />} color="blue" />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Revenue vs Cost</h2>
          <p className="text-sm text-gray-500">Selected filters ke call records ka financial summary</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `₹${value}`} />
              <Tooltip formatter={(value) => money(value as number)} />
              <Legend />
              <Bar dataKey="amount" name="Amount (INR)" fill="#6366f1" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Call Transaction Ledger</h2>
            <p className="text-sm text-gray-500">{total.toLocaleString()} records found</p>
          </div>
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search call, phone, org or agent"
              className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <select
            value={filters.organization_id}
            onChange={(e) => setFilters((prev) => ({ ...prev, organization_id: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          >
            <option value="">All Organizations</option>
            {organizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="no_answer">No Answer</option>
          </select>
          <select
            value={filters.call_type}
            onChange={(e) => setFilters((prev) => ({ ...prev, call_type: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
          >
            <option value="">All Call Types</option>
            <option value="inbound">Inbound</option>
            <option value="outbound">Outbound</option>
          </select>
          <input
            type="date"
            value={filters.from}
            onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
            aria-label="From date"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={filters.to}
              onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))}
              className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm"
              aria-label="To date"
            />
            <button onClick={clearFilters} className="rounded-lg border px-3 text-sm text-gray-600 hover:bg-gray-50">
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Call ID / Date</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Duration</th>
                <th className="px-4 py-3 text-right">Company Cost</th>
                <th className="px-4 py-3 text-right">Revenue</th>
                <th className="px-4 py-3 text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-500">Loading finance records...</td></tr>
              ) : filteredRecords.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-gray-500">No call records found. Seeder run karein ya filters clear karein.</td></tr>
              ) : filteredRecords.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{item.call_id}</div>
                    <div className="mt-1 text-xs text-gray-500">{dateTime(item.called_at)}</div>
                  </td>
                  <td className="px-4 py-3">{item.organization?.name ?? "—"}</td>
                  <td className="px-4 py-3">{item.agent?.name ?? "—"}</td>
                  <td className="px-4 py-3">{item.phone_number}</td>
                  <td className="px-4 py-3 capitalize">{item.call_type}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[item.status]}`}>
                      {item.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">{item.duration}s</td>
                  <td className="px-4 py-3 text-right">{money(item.company_cost)}</td>
                  <td className="px-4 py-3 text-right">{money(item.charged_amount)}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${Number(item.profit) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {money(item.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">Page {page} of {lastPage}</p>
          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => fetchFinance(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              disabled={page >= lastPage || loading}
              onClick={() => fetchFinance(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "indigo" | "emerald" | "amber" | "blue";
}) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-lg p-2 ${colors[color]}`}>{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
