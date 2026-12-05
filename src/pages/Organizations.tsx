import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Building2,
  RefreshCw,
  Pencil,
  Trash2,
  Power,
  X,
} from "lucide-react";
import { Eye } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";

interface Organization {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  contact_person: string | null;
  status: "active" | "inactive";
  sms_enabled: boolean;
  call_transfer_enabled: boolean;
  caller_memory_enabled: boolean;
  address: string | null;
  created_at: string;
}

interface Pagination {
  current_page: number;
  last_page: number;
  total: number;
}

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  contact_person: "",
  status: "active",
  sms_enabled: false,
  call_transfer_enabled: false,
  caller_memory_enabled: false,
  address: "",
};

export default function Organizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  const [pagination, setPagination] = useState<Pagination>({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState(emptyForm);

  // Fetch organizations from Laravel
  async function fetchOrganizations() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/organizations", {
        params: {
          search,
          status,
          page,
          per_page: 10,
        },
      });

      setOrganizations(response.data.data);

      setPagination({
        current_page: response.data.current_page,
        last_page: response.data.last_page,
        total: response.data.total,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load organizations");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrganizations();
  }, [search, status, page]);

  // Open create form
  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  // Open edit form
  function openEditForm(org: Organization) {
    setEditingId(org.id);

    setForm({
      name: org.name,
      email: org.email,
      phone: org.phone || "",
      contact_person: org.contact_person || "",
      status: org.status,
      sms_enabled: org.sms_enabled,
      call_transfer_enabled: org.call_transfer_enabled,
      caller_memory_enabled: org.caller_memory_enabled,
      address: org.address || "",
    });

    setShowForm(true);
  }

  // Save organization
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await api.put(`/admin/organizations/${editingId}`, form);
      } else {
        await api.post("/admin/organizations", form);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchOrganizations();
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        setError(Object.values(validationErrors).flat().join(" "));
      } else {
        setError(err.response?.data?.message || "Unable to save organization");
      }
    }
  }

  // Activate / Deactivate
  async function toggleStatus(org: Organization) {
    try {
      await api.patch(`/admin/organizations/${org.id}/status`);

      await fetchOrganizations();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update organization status",
      );
    }
  }

  // Soft delete
  async function deleteOrganization(org: Organization) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${org.name}?`,
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/organizations/${org.id}`);

      await fetchOrganizations();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to delete organization");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Organizations</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your AI calling platform organizations
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Organization
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Organizations</p>

          <h2 className="mt-2 text-2xl font-bold">{pagination.total}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Active on Current Page</p>

          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {organizations.filter((org) => org.status === "active").length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Inactive on Current Page</p>

          <h2 className="mt-2 text-2xl font-bold text-red-500">
            {organizations.filter((org) => org.status === "inactive").length}
          </h2>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <div className="relative min-w-60 flex-1">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email or phone..."
            className="input pl-10"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="input w-44"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={fetchOrganizations}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

    
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

    
      {showForm && (
        <div className="rounded-xl border bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {editingId ? "Edit Organization" : "Create Organization"}
            </h2>

            <button
              onClick={() => setShowForm(false)}
              className="text-slate-500 hover:text-slate-900"
            >
              <X size={20} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <input
              className="input"
              placeholder="Organization Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />

            <input
              className="input"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />

            <input
              className="input"
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <input
              className="input"
              placeholder="Contact Person"
              value={form.contact_person}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact_person: e.target.value,
                })
              }
            />

            <select
              className="input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <input
              className="input"
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />

            <div className="flex flex-wrap gap-5 md:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.sms_enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sms_enabled: e.target.checked,
                    })
                  }
                />
                SMS Enabled
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.call_transfer_enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      call_transfer_enabled: e.target.checked,
                    })
                  }
                />
                Call Transfer
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.caller_memory_enabled}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      caller_memory_enabled: e.target.checked,
                    })
                  }
                />
                Caller Memory
              </label>
            </div>

            <div className="flex gap-3 md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {editingId ? "Update" : "Create"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-5 py-2.5 text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

     
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-4">Organization</th>
              <th className="px-5 py-4">Contact</th>
              <th className="px-5 py-4">Features</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Created</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500">
                  Loading organizations...
                </td>
              </tr>
            ) : organizations.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500">
                  No organizations found
                </td>
              </tr>
            ) : (
              organizations.map((org) => (
                <tr key={org.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                        <Building2 size={20} />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-900">
                          {org.name}
                        </p>

                        <p className="text-xs text-slate-500">{org.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p>{org.contact_person || "-"}</p>
                    <p className="text-xs text-slate-500">{org.phone || "-"}</p>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {org.sms_enabled && (
                        <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-600">
                          SMS
                        </span>
                      )}

                      {org.call_transfer_enabled && (
                        <span className="rounded bg-purple-50 px-2 py-1 text-xs text-purple-600">
                          Transfer
                        </span>
                      )}

                      {org.caller_memory_enabled && (
                        <span className="rounded bg-orange-50 px-2 py-1 text-xs text-orange-600">
                          Memory
                        </span>
                      )}

                      {!org.sms_enabled &&
                        !org.call_transfer_enabled &&
                        !org.caller_memory_enabled && (
                          <span className="text-xs text-slate-400">
                            No features
                          </span>
                        )}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        org.status === "active"
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {org.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {new Date(org.created_at).toLocaleDateString()}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        title="Edit"
                        onClick={() => openEditForm(org)}
                        className="rounded-lg border p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        title="Activate / Deactivate"
                        onClick={() => toggleStatus(org)}
                        className="rounded-lg border p-2 text-orange-600 hover:bg-orange-50"
                      >
                        <Power size={16} />
                      </button>
                      <Link
                        to={`/organizations/${org.id}`}
                        title="View Details"
                        className="rounded-lg border p-2 text-indigo-600 hover:bg-indigo-50"
                      >
                        <Eye size={16} />
                      </Link>

                      <button
                        title="Delete"
                        onClick={() => deleteOrganization(org)}
                        className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Total: {pagination.total} organizations
          {" | "}
          Page {pagination.current_page} of {pagination.last_page}
        </p>

        <div className="flex gap-2">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <button
            disabled={page >= pagination.last_page || loading}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
