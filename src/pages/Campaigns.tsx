
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Plus,
  Search,
  Upload,
  Play,
  Pause,
  RotateCcw,
  Square,
  Loader2,
  Users,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";

interface Organization {
  id: number;
  name: string;
}

interface Agent {
  id: number;
  name: string;
  organization_id: number;
  status: string;
}

interface Campaign {
  id: number;
  name: string;
  organization_id: number;
  agent_id: number | null;
  status: string;
  total_contacts: number;
  processed_contacts: number;
  completed_calls: number;
  failed_calls: number;
  organization?: Organization;
  agent?: Agent;
  contacts_count?: number;
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    name: "",
    organization_id: "",
    agent_id: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingCampaign, setUploadingCampaign] = useState<number | null>(null);
  const [processingCampaign, setProcessingCampaign] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCampaigns();
    fetchOrganizations();
    fetchAgents();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/campaigns", {
        params: {
          search,
          status: statusFilter,
          per_page: 100,
        },
      });

      setCampaigns(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError("Campaigns load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/admin/organizations", {
        params: { per_page: 100, status: "active" },
      });

      setOrganizations(response.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAgents = async () => {
    try {
      const response = await api.get("/admin/agents", {
        params: { per_page: 100, status: "active" },
      });

      setAgents(response.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const createCampaign = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setCreating(true);
      setError("");
      setMessage("");

      await api.post("/admin/campaigns", {
        name: form.name,
        organization_id: Number(form.organization_id),
        agent_id: form.agent_id ? Number(form.agent_id) : null,
      });

      setMessage("Campaign created successfully.");
      setShowModal(false);

      setForm({
        name: "",
        organization_id: "",
        agent_id: "",
      });

      await fetchCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.message || "Campaign create failed.");
    } finally {
      setCreating(false);
    }
  };

  const uploadContacts = async (campaignId: number) => {
    if (!selectedFile) {
      setError("Please select a CSV file first.");
      return;
    }

    try {
      setUploadingCampaign(campaignId);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await api.post(
        `/admin/campaigns/${campaignId}/contacts/upload`,
        formData
      );

      setMessage(
        `Imported: ${response.data.inserted}, Invalid: ${response.data.invalid}, Duplicates: ${response.data.duplicates}`
      );

      setSelectedFile(null);
      await fetchCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.message || "CSV upload failed.");
    } finally {
      setUploadingCampaign(null);
    }
  };

  const campaignAction = async (
    campaignId: number,
    action: string
  ) => {
    try {
      setError("");
      setMessage("");

      await api.post(`/admin/campaigns/${campaignId}/${action}`);

      setMessage(`Campaign ${action} successful.`);
      await fetchCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.message || "Action failed.");
    }
  };

  const processDemo = async (campaignId: number) => {
    try {
      setProcessingCampaign(campaignId);
      setError("");

      const response = await api.post(
        `/admin/campaigns/${campaignId}/process-demo`
      );

      setMessage(
        `Processed ${response.data.processed} contacts. Completed: ${response.data.completed}, Failed: ${response.data.failed}`
      );

      await fetchCampaigns();
    } catch (err: any) {
      setError(err.response?.data?.message || "Demo processing failed.");
    } finally {
      setProcessingCampaign(null);
    }
  };

  const filteredAgents = agents.filter(
    (agent) => String(agent.organization_id) === form.organization_id
  );

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      draft: "bg-gray-100 text-gray-700",
      queued: "bg-blue-100 text-blue-700",
      running: "bg-green-100 text-green-700",
      paused: "bg-yellow-100 text-yellow-700",
      completed: "bg-purple-100 text-purple-700",
      stopped: "bg-red-100 text-red-700",
    };

    return classes[status] || "bg-gray-100 text-gray-700";
  };

  const progress = (campaign: Campaign) => {
    if (!campaign.total_contacts) return 0;

    return Math.min(
      100,
      Math.round(
        (campaign.processed_contacts / campaign.total_contacts) * 100
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Outbound Campaigns
          </h1>
          <p className="text-sm text-gray-500">
            Manage demo AI calling campaigns
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Campaign
        </button>
      </div>

      {message && (
        <div className="rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            className="w-full rounded-lg border py-2 pl-10 pr-3"
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") fetchCampaigns();
            }}
          />
        </div>

        <select
          className="rounded-lg border px-4 py-2"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
          }}
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="running">Running</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
          <option value="stopped">Stopped</option>
        </select>

        <button
          onClick={fetchCampaigns}
          className="rounded-lg border px-4 py-2 hover:bg-gray-50"
        >
          Search
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-4">Campaign</th>
                <th className="p-4">Organization</th>
                <th className="p-4">Agent</th>
                <th className="p-4">Status</th>
                <th className="p-4">Contacts</th>
                <th className="p-4">Progress</th>
                <th className="p-4">Results</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-t">
                  <td className="p-4 font-medium">{campaign.name}</td>

                  <td className="p-4">
                    {campaign.organization?.name || `Org #${campaign.organization_id}`}
                  </td>

                  <td className="p-4">
                    {campaign.agent?.name || "No agent"}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                        campaign.status
                      )}`}
                    >
                      {campaign.status}
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Users size={16} />
                      {campaign.total_contacts}
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="w-32">
                      <div className="mb-1 flex justify-between text-xs">
                        <span>{progress(campaign)}%</span>
                        <span>{campaign.processed_contacts}</span>
                      </div>

                      <div className="h-2 rounded-full bg-gray-200">
                        <div
                          className="h-2 rounded-full bg-blue-600"
                          style={{ width: `${progress(campaign)}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle size={15} />
                      {campaign.completed_calls}
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-red-600">
                      <XCircle size={15} />
                      {campaign.failed_calls}
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {campaign.status === "draft" && (
                        <>
                          <label className="cursor-pointer rounded-lg border px-3 py-2 hover:bg-gray-50">
                            <Upload size={16} className="inline" />
                            <input
                              type="file"
                              accept=".csv,.txt"
                              className="hidden"
                              onChange={(e) => {
                                setSelectedFile(e.target.files?.[0] || null);
                              }}
                            />
                          </label>

                          <button
                            onClick={() => uploadContacts(campaign.id)}
                            disabled={uploadingCampaign === campaign.id}
                            className="rounded-lg bg-indigo-600 px-3 py-2 text-white disabled:opacity-50"
                          >
                            {uploadingCampaign === campaign.id
                              ? "Uploading..."
                              : "Import"}
                          </button>

                          <button
                            onClick={() => campaignAction(campaign.id, "start")}
                            className="rounded-lg bg-green-600 px-3 py-2 text-white"
                          >
                            <Play size={16} />
                          </button>
                        </>
                      )}

                      {campaign.status === "running" && (
                        <>
                          <button
                            onClick={() => processDemo(campaign.id)}
                            disabled={processingCampaign === campaign.id}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
                          >
                            {processingCampaign === campaign.id
                              ? "Processing..."
                              : "Process 10"}
                          </button>

                          <button
                            onClick={() => campaignAction(campaign.id, "pause")}
                            className="rounded-lg bg-yellow-500 px-3 py-2 text-white"
                          >
                            <Pause size={16} />
                          </button>

                          <button
                            onClick={() => campaignAction(campaign.id, "stop")}
                            className="rounded-lg bg-red-600 px-3 py-2 text-white"
                          >
                            <Square size={16} />
                          </button>
                        </>
                      )}

                      {campaign.status === "paused" && (
                        <>
                          <button
                            onClick={() => campaignAction(campaign.id, "resume")}
                            className="rounded-lg bg-green-600 px-3 py-2 text-white"
                          >
                            <RotateCcw size={16} />
                          </button>

                          <button
                            onClick={() => campaignAction(campaign.id, "stop")}
                            className="rounded-lg bg-red-600 px-3 py-2 text-white"
                          >
                            <Square size={16} />
                          </button>
                        </>
                      )}

                      <button
                        onClick={() =>
                          window.location.href = `/campaigns/${campaign.id}`
                        }
                        className="rounded-lg border px-3 py-2"
                        title="Campaign Details"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {campaigns.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-gray-500">
                    No campaigns found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={createCampaign}
            className="w-full max-w-lg space-y-5 rounded-xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold">Create Campaign</h2>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Campaign Name
              </label>

              <input
                required
                className="w-full rounded-lg border p-3"
                placeholder="December Outbound Campaign"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Organization
              </label>

              <select
                required
                className="w-full rounded-lg border p-3"
                value={form.organization_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    organization_id: e.target.value,
                    agent_id: "",
                  })
                }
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
              <label className="mb-1 block text-sm font-medium">
                AI Agent
              </label>

              <select
                className="w-full rounded-lg border p-3"
                value={form.agent_id}
                onChange={(e) =>
                  setForm({ ...form, agent_id: e.target.value })
                }
              >
                <option value="">Select Agent (Optional)</option>

                {filteredAgents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border px-4 py-2"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Campaign"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
