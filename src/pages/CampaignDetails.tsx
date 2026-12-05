
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, Download } from "lucide-react";
import api from "../services/api";

interface Contact {
  id: number;
  phone_number: string;
  status: string;
  duration: number;
  company_cost: number;
  charged_amount: number;
  result: string | null;
}

export default function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<any>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/admin/campaigns/${id}`);

      const data = response.data.data ?? response.data;

      setCampaign(data);

      const contactData = data.contacts?.data ?? data.contacts ?? [];

      setContacts(Array.isArray(contactData) ? contactData : []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Campaign details load failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // CSV Export - component ke andar
  const exportContacts = async () => {
    try {
      setError("");

      const response = await api.get(
        `/admin/campaigns/${id}/contacts/export`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "text/csv",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `campaign_${id}_contacts.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error("CSV Export Error:", err);

      setError(
        err.response?.data?.message ||
          "CSV export failed."
      );
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading campaign details...</div>;
  }

  if (error && !campaign) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  if (!campaign) {
    return <div className="p-6">Campaign not found.</div>;
  }

  const statusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "calling":
        return "bg-blue-100 text-blue-700";
      case "queued":
        return "bg-yellow-100 text-yellow-700";
      case "no_answer":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/campaigns")}
            className="mb-3 flex items-center gap-2 text-gray-500 hover:text-black"
          >
            <ArrowLeft size={18} />
            Back to Campaigns
          </button>

          <h1 className="text-2xl font-bold">
            {campaign.name}
          </h1>

          <p className="text-sm text-gray-500">
            Campaign ID: {campaign.id}
          </p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={fetchDetails}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={exportContacts}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Contacts</p>
          <h2 className="mt-2 text-2xl font-bold">
            {campaign.total_contacts ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Processed</p>
          <h2 className="mt-2 text-2xl font-bold">
            {campaign.processed_contacts ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Completed Calls</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {campaign.completed_calls ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Failed Calls</p>
          <h2 className="mt-2 text-2xl font-bold text-red-600">
            {campaign.failed_calls ?? 0}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border bg-white">
        <div className="border-b p-5">
          <h2 className="text-lg font-semibold">
            Campaign Contacts
          </h2>

          <p className="text-sm text-gray-500">
            Imported contacts and their call results
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Status</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Company Cost</th>
                <th className="p-4">Charged Amount</th>
                <th className="p-4">Result</th>
              </tr>
            </thead>

            <tbody>
              {contacts.map((contact) => (
                <tr
                  key={contact.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-4">{contact.id}</td>
                  <td className="p-4">{contact.phone_number}</td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                        contact.status
                      )}`}
                    >
                      {contact.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {contact.duration ?? 0}s
                  </td>

                  <td className="p-4">
                    ₹{Number(contact.company_cost ?? 0).toFixed(2)}
                  </td>

                  <td className="p-4">
                    ₹{Number(contact.charged_amount ?? 0).toFixed(2)}
                  </td>

                  <td className="p-4">
                    {contact.result ?? "-"}
                  </td>
                </tr>
              ))}

              {contacts.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-gray-500"
                  >
                    No contacts found in this campaign.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
