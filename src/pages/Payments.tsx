
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  Search,
  RefreshCw,
  Plus,
} from "lucide-react";

interface Payment {
  id: number;
  organization_id: number;
  credit_package_id: number;
  amount: string;
  currency: string;
  credits: number;
  bonus_credits: number;
  status: "paid" | "pending" | "failed" | "cancelled";
  stripe_session_id: string | null;
  created_at: string;
  paid_at: string | null;
  organization?: {
    id: number;
    name: string;
  };
  package?: {
    id: number;
    name: string;
    credits: number;
    bonus_credits: number;
  };
}

interface CreditPackage {
  id: number;
  name: string;
  credits: number;
  bonus_credits: number;
  price: string;
  currency: string;
  status: string;
}

interface Pagination {
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [packages, setPackages] = useState<CreditPackage[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    organization_id: "",
    credit_package_id: "",
    status: "paid",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 10,
  });

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/package-purchases", {
        params: {
          search,
          status,
          organization_id: organizationId,
          from,
          to,
          page,
          per_page: 10,
        },
      });

      setPayments(response.data.data);
      setPagination({
        current_page: response.data.current_page,
        last_page: response.data.last_page,
        total: response.data.total,
        per_page: response.data.per_page,
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Payments load nahi ho paayi."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/admin/organizations", {
        params: {
          per_page: 100,
        },
      });

      setOrganizations(response.data.data);
    } catch (err) {
      console.error("Organizations load error", err);
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await api.get("/admin/packages", {
        params: {
          per_page: 100,
          status: "active",
        },
      });

      setPackages(response.data.data);
    } catch (err) {
      console.error("Packages load error", err);
    }
  };

  const createDemoPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.organization_id || !formData.credit_package_id) {
      setError("Organization aur package select karo.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccessMessage("");

      await api.post("/admin/demo-payments", {
        organization_id: Number(formData.organization_id),
        credit_package_id: Number(formData.credit_package_id),
        status: formData.status,
      });

      setShowModal(false);
      setFormData({
        organization_id: "",
        credit_package_id: "",
        status: "paid",
      });
      setSuccessMessage("Demo payment successfully created!");

      await fetchPayments();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Demo payment create nahi ho paayi."
      );
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
    fetchPackages();
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [search, status, organizationId, from, to, page]);

  const getStatusStyle = (paymentStatus: string) => {
    switch (paymentStatus) {
      case "paid":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "failed":
        return "bg-red-100 text-red-700";

      case "cancelled":
        return "bg-gray-100 text-gray-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const exportCSV = () => {
    const headers = [
      "Payment ID",
      "Organization",
      "Package",
      "Amount",
      "Currency",
      "Credits",
      "Status",
      "Created At",
      "Paid At",
    ];

    const rows = payments.map((payment) => [
      payment.id,
      payment.organization?.name || "",
      payment.package?.name || "",
      payment.amount,
      payment.currency,
      payment.credits + payment.bonus_credits,
      payment.status,
      payment.created_at,
      payment.paid_at || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "payments-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const paidCount = payments.filter(
    (payment) => payment.status === "paid"
  ).length;

  const pendingCount = payments.filter(
    (payment) => payment.status === "pending"
  ).length;

  const failedCount = payments.filter(
    (payment) => payment.status === "failed"
  ).length;

  const totalAmount = payments
    .filter((payment) => payment.status === "paid")
    .reduce(
      (total, payment) => total + Number(payment.amount),
      0
    );

  return (
    <div className="space-y-6">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payments
          </h1>

          <p className="text-gray-500 mt-1">
            Manage dummy payment transactions and testing records.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              setError("");
              setSuccessMessage("");
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700"
          >
            <Plus size={16} />
            Generate Demo Payment
          </button>

          <button
            onClick={fetchPayments}
            className="flex items-center gap-2 border rounded-lg px-4 py-2 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={payments.length === 0}
            className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">

        <div className="bg-white rounded-xl border p-5">
          <div className="flex justify-between">
            <p className="text-gray-500">Total Records</p>
            <CreditCard className="text-blue-600" />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {pagination.total}
          </h2>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <div className="flex justify-between">
            <p className="text-gray-500">Paid on Current Page</p>
            <CheckCircle className="text-green-600" />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {paidCount}
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            ₹{totalAmount.toFixed(2)} on current page
          </p>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <div className="flex justify-between">
            <p className="text-gray-500">Pending</p>
            <Clock className="text-yellow-600" />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {pendingCount}
          </h2>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <div className="flex justify-between">
            <p className="text-gray-500">Failed</p>
            <XCircle className="text-red-600" />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {failedCount}
          </h2>
        </div>

      </div>

      <div className="bg-white border rounded-xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search payment..."
              className="border rounded-lg pl-10 pr-3 py-2 w-full"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="border rounded-lg px-3 py-2"
          >
            <option value="">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={organizationId}
            onChange={(e) => {
              setOrganizationId(e.target.value);
              setPage(1);
            }}
            className="border rounded-lg px-3 py-2"
          >
            <option value="">All Organizations</option>

            {organizations.map((organization) => (
              <option
                key={organization.id}
                value={organization.id}
              >
                {organization.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            className="border rounded-lg px-3 py-2"
          />

          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            className="border rounded-lg px-3 py-2"
          />

        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">

        {error && (
          <div className="p-4 bg-red-50 text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">

            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left p-4">Payment ID</th>
                <th className="text-left p-4">Organization</th>
                <th className="text-left p-4">Package</th>
                <th className="text-left p-4">Amount</th>
                <th className="text-left p-4">Credits</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center p-10 text-gray-500"
                  >
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center p-10 text-gray-500"
                  >
                    No payment records found.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium">
                      PAY-{payment.id}
                    </td>

                    <td className="p-4">
                      {payment.organization?.name || "Unknown"}
                    </td>

                    <td className="p-4">
                      {payment.package?.name || "Unknown Package"}
                    </td>

                    <td className="p-4 font-medium">
                      {payment.currency}{" "}
                      {Number(payment.amount).toFixed(2)}
                    </td>

                    <td className="p-4">
                      {payment.credits + payment.bonus_credits}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(payment.status)}`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {new Date(
                        payment.created_at
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 p-4 border-t">

          <p className="text-sm text-gray-500">
            Total {pagination.total} records · Page{" "}
            {pagination.current_page} of {pagination.last_page}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="border rounded-lg px-4 py-2 disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={page >= pagination.last_page || loading}
              onClick={() => setPage((current) => current + 1)}
              className="border rounded-lg px-4 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>

        </div>

      </div>

      <p className="text-xs text-gray-500">
        Demo/testing payment records only. No real payment gateway is connected.
      </p>


      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                Generate Demo Payment
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={createDemoPayment} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Organization
                </label>

                <select
                  required
                  value={formData.organization_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      organization_id: e.target.value,
                    })
                  }
                  className="border rounded-lg px-3 py-2 w-full"
                >
                  <option value="">Select Organization</option>

                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Credit Package
                </label>

                <select
                  required
                  value={formData.credit_package_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      credit_package_id: e.target.value,
                    })
                  }
                  className="border rounded-lg px-3 py-2 w-full"
                >
                  <option value="">Select Package</option>

                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} - {pkg.credits + pkg.bonus_credits} Credits - {pkg.currency} {pkg.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Payment Status
                </label>

                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value,
                    })
                  }
                  className="border rounded-lg px-3 py-2 w-full"
                >
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-sm text-yellow-800">
                Demo testing only. No real payment will be processed.
                Paid demo records add credits to the organization wallet.
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="border rounded-lg px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="bg-blue-600 text-white rounded-lg px-5 py-2 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Demo Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
