
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  Package as PackageIcon,
  Loader2,
} from "lucide-react";

import api from "../services/api";

interface CreditPackage {
  id: number;
  name: string;
  description: string | null;
  credits: number;
  bonus_credits: number;
  price: string | number;
  currency: string;
  status: "active" | "inactive";
}

interface PackageForm {
  name: string;
  description: string;
  credits: string;
  bonus_credits: string;
  price: string;
  currency: string;
  status: "active" | "inactive";
}

const initialForm: PackageForm = {
  name: "",
  description: "",
  credits: "1000",
  bonus_credits: "0",
  price: "",
  currency: "INR",
  status: "active",
};

export default function Packages() {
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] =
    useState<CreditPackage | null>(null);

  const [form, setForm] = useState<PackageForm>(initialForm);
  const [error, setError] = useState("");

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/packages", {
        params: {
          search,
          status: statusFilter,
          page,
          per_page: 10,
        },
      });

      setPackages(response.data.data);
      setLastPage(response.data.last_page);
      setTotal(response.data.total);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load packages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [search, statusFilter, page]);

  const openCreateModal = () => {
    setEditingPackage(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item: CreditPackage) => {
    setEditingPackage(item);

    setForm({
      name: item.name,
      description: item.description || "",
      credits: String(item.credits),
      bonus_credits: String(item.bonus_credits),
      price: String(item.price),
      currency: item.currency,
      status: item.status,
    });

    setError("");
    setModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const payload = {
        ...form,
        credits: Number(form.credits),
        bonus_credits: Number(form.bonus_credits),
        price: Number(form.price),
      };

      if (editingPackage) {
        await api.put(
          `/admin/packages/${editingPackage.id}`,
          payload
        );
      } else {
        await api.post("/admin/packages", payload);
      }

      setModalOpen(false);
      setEditingPackage(null);
      setForm(initialForm);

      await fetchPackages();
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        setError(Object.values(validationErrors).flat().join(" "));
      } else {
        setError(
          err.response?.data?.message || "Unable to save package."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item: CreditPackage) => {
    try {
      await api.patch(`/admin/packages/${item.id}/status`);
      await fetchPackages();
    } catch {
      alert("Unable to update package status.");
    }
  };

  const handleDelete = async (item: CreditPackage) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${item.name}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/packages/${item.id}`);
      await fetchPackages();
    } catch {
      alert("Unable to delete package.");
    }
  };

  const activePackages = packages.filter(
    (item) => item.status === "active"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Credit Packages
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage credit plans for AI calling organizations.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Package
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <PackageIcon size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Packages</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {total}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div>
            <p className="text-sm text-gray-500">
              Active Packages (Current Page)
            </p>
            <h2 className="text-2xl font-bold text-green-600">
              {activePackages}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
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
            placeholder="Search package..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {error && !modalOpen && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Package</th>
                <th className="px-5 py-4">Credits</th>
                <th className="px-5 py-4">Bonus</th>
                <th className="px-5 py-4">Total Credits</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <Loader2
                      size={28}
                      className="mx-auto animate-spin text-indigo-600"
                    />
                    <p className="mt-2 text-gray-500">
                      Loading packages...
                    </p>
                  </td>
                </tr>
              ) : packages.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-gray-500"
                  >
                    No packages found.
                  </td>
                </tr>
              ) : (
                packages.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {item.name}
                      </p>

                      <p className="max-w-xs truncate text-xs text-gray-500">
                        {item.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {item.credits.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 text-green-600">
                      +{item.bonus_credits.toLocaleString()}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {(item.credits + item.bonus_credits).toLocaleString()}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-900">
                      {item.currency} {Number(item.price).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="Edit Package"
                          onClick={() => openEditModal(item)}
                          className="rounded-md p-2 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Toggle Status"
                          onClick={() => handleToggleStatus(item)}
                          className="rounded-md p-2 text-amber-600 hover:bg-amber-50"
                        >
                          <Power size={17} />
                        </button>

                        <button
                          title="Delete Package"
                          onClick={() => handleDelete(item)}
                          className="rounded-md p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
          <p className="text-sm text-gray-500">
            Total {total} packages
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
              Page {page} of {lastPage}
            </span>

            <button
              disabled={page >= lastPage}
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPackage ? "Edit Package" : "Create Package"}
              </h2>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Package Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  placeholder="Starter Package"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  placeholder="Describe this package..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Credits
                  </label>

                  <input
                    type="number"
                    name="credits"
                    min="1"
                    value={form.credits}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Bonus Credits
                  </label>

                  <input
                    type="number"
                    name="bonus_credits"
                    min="0"
                    value={form.bonus_credits}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Price
                  </label>

                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                    placeholder="999.00"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Currency
                  </label>

                  <select
                    name="currency"
                    value={form.currency}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg bg-indigo-50 p-4">
                <p className="text-sm text-indigo-700">
                  Total credits the customer receives:
                </p>

                <p className="mt-1 text-xl font-bold text-indigo-900">
                  {(
                    Number(form.credits || 0) +
                    Number(form.bonus_credits || 0)
                  ).toLocaleString()}
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {editingPackage ? "Update Package" : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
