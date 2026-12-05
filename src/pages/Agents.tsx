
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Power,
  X,
  Bot,
  Loader2,
} from "lucide-react";

import api from "../services/api";

interface Organization {
  id: number;
  name: string;
}

interface Agent {
  id: number;
  organization_id: number;
  name: string;
  phone_number: string;
  voice: string;
  languages: string[];
  call_direction: "inbound" | "outbound" | "both";
  connection_type: "sip" | "web";
  transfer_enabled: boolean;
  transfer_number: string | null;
  status: "active" | "inactive";
  organization?: Organization;
}

interface AgentForm {
  organization_id: string;
  name: string;
  phone_number: string;
  voice: string;
  languages: string;
  call_direction: "inbound" | "outbound" | "both";
  connection_type: "sip" | "web";
  transfer_enabled: boolean;
  transfer_number: string;
  status: "active" | "inactive";
}

const initialForm: AgentForm = {
  organization_id: "",
  name: "",
  phone_number: "",
  voice: "female",
  languages: "English, Hindi",
  call_direction: "outbound",
  connection_type: "web",
  transfer_enabled: false,
  transfer_number: "",
  status: "active",
};

export default function Agents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [organizationFilter, setOrganizationFilter] = useState("");

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [form, setForm] = useState<AgentForm>(initialForm);

  const [error, setError] = useState("");

  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/admin/organizations", {
        params: {
          per_page: 100,
        },
      });

      setOrganizations(response.data.data);
    } catch (err) {
      console.error("Organizations load error:", err);
    }
  };

  const fetchAgents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/agents", {
        params: {
          search,
          status: statusFilter,
          organization_id: organizationFilter,
          page,
          per_page: 10,
        },
      });

      setAgents(response.data.data);
      setLastPage(response.data.last_page);
      setTotal(response.data.total);
    } catch (err) {
      console.error("Agents load error:", err);
      setError("Unable to load agents. Please check your API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [search, statusFilter, organizationFilter, page]);

  const openCreateModal = () => {
    setEditingAgent(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (agent: Agent) => {
    setEditingAgent(agent);

    setForm({
      organization_id: String(agent.organization_id),
      name: agent.name,
      phone_number: agent.phone_number,
      voice: agent.voice,
      languages: agent.languages?.join(", ") || "",
      call_direction: agent.call_direction,
      connection_type: agent.connection_type,
      transfer_enabled: agent.transfer_enabled,
      transfer_number: agent.transfer_number || "",
      status: agent.status,
    });

    setError("");
    setModalOpen(true);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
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

    if (!form.organization_id) {
      setError("Please select an organization.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        organization_id: Number(form.organization_id),
        languages: form.languages
          .split(",")
          .map((language) => language.trim())
          .filter(Boolean),
        transfer_number: form.transfer_number || null,
      };

      if (editingAgent) {
        await api.put(`/admin/agents/${editingAgent.id}`, payload);
      } else {
        await api.post("/admin/agents", payload);
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingAgent(null);

      await fetchAgents();
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        setError(
          Object.values(validationErrors)
            .flat()
            .join(" ")
        );
      } else {
        setError(
          err.response?.data?.message || "Unable to save agent."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (agent: Agent) => {
    try {
      await api.patch(`/admin/agents/${agent.id}/status`);
      await fetchAgents();
    } catch (err) {
      alert("Unable to update agent status.");
    }
  };

  const handleDelete = async (agent: Agent) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${agent.name}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/agents/${agent.id}`);
      await fetchAgents();
    } catch (err) {
      alert("Unable to delete agent.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            AI Agents
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage AI calling agents across organizations.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Agent
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
            <Bot size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Agents</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {total}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search agent, phone or organization..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={organizationFilter}
          onChange={(e) => {
            setOrganizationFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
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
                <th className="px-5 py-4">Agent</th>
                <th className="px-5 py-4">Organization</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Languages</th>
                <th className="px-5 py-4">Direction</th>
                <th className="px-5 py-4">Connection</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Loader2
                      className="mx-auto animate-spin text-indigo-600"
                      size={28}
                    />
                    <p className="mt-2 text-gray-500">
                      Loading agents...
                    </p>
                  </td>
                </tr>
              ) : agents.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-gray-500"
                  >
                    No agents found.
                  </td>
                </tr>
              ) : (
                agents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-900">
                        {agent.name}
                      </div>

                      <div className="text-xs text-gray-500">
                        {agent.voice} voice
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {agent.organization?.name || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {agent.phone_number}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {agent.languages?.join(", ")}
                    </td>

                    <td className="px-5 py-4 capitalize text-gray-700">
                      {agent.call_direction}
                    </td>

                    <td className="px-5 py-4 uppercase text-gray-700">
                      {agent.connection_type}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          agent.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {agent.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="Edit Agent"
                          onClick={() => openEditModal(agent)}
                          className="rounded-md p-2 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Toggle Status"
                          onClick={() => handleToggleStatus(agent)}
                          className="rounded-md p-2 text-amber-600 hover:bg-amber-50"
                        >
                          <Power size={17} />
                        </button>

                        <button
                          title="Delete Agent"
                          onClick={() => handleDelete(agent)}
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
            Total {total} agents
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingAgent ? "Edit Agent" : "Create Agent"}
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
                  Organization
                </label>

                <select
                  name="organization_id"
                  value={form.organization_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                >
                  <option value="">Select Organization</option>

                  {organizations.map((organization) => (
                    <option
                      key={organization.id}
                      value={organization.id}
                    >
                      {organization.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Agent Name
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                    placeholder="Customer Support Agent"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Phone Number
                  </label>

                  <input
                    name="phone_number"
                    value={form.phone_number}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                    placeholder="+919876543210"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Voice
                  </label>

                  <select
                    name="voice"
                    value={form.voice}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Languages
                  </label>

                  <input
                    name="languages"
                    value={form.languages}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                    placeholder="English, Hindi"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Separate languages with commas.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Call Direction
                  </label>

                  <select
                    name="call_direction"
                    value={form.call_direction}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  >
                    <option value="inbound">Inbound</option>
                    <option value="outbound">Outbound</option>
                    <option value="both">Both</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Connection Type
                  </label>

                  <select
                    name="connection_type"
                    value={form.connection_type}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                  >
                    <option value="web">Web</option>
                    <option value="sip">SIP</option>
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

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Transfer Number
                  </label>

                  <input
                    name="transfer_number"
                    value={form.transfer_number}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5"
                    placeholder="+919876543211"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.transfer_enabled}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      transfer_enabled: e.target.checked,
                    }))
                  }
                />

                Enable Call Transfer
              </label>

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
                  {saving && <Loader2 size={16} className="animate-spin" />}

                  {editingAgent ? "Update Agent" : "Create Agent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
