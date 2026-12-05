
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Building2, Wallet, CreditCard } from "lucide-react";
import api from "../services/api";

interface Organization {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  contact_person: string | null;
  status: string;
  sms_enabled: boolean;
  call_transfer_enabled: boolean;
  caller_memory_enabled: boolean;
  address: string | null;
  wallet?: {
    balance: string;
  };
}

interface Transaction {
  id: number;
  type: string;
  amount: string;
  balance_after: string;
  description: string;
  reference: string | null;
  created_at: string;
}

export default function OrganizationDetails() {
  const { id } = useParams();

  const [organization, setOrganization] =
    useState<Organization | null>(null);

  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDetails() {
      try {
        const response = await api.get(
          `/admin/organizations/${id}`
        );

        setOrganization(response.data.data);
        setTransactions(response.data.transactions.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Unable to load organization details"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDetails();
  }, [id]);

  if (loading) {
    return <p className="p-6">Loading organization...</p>;
  }

  if (error || !organization) {
    return (
      <div className="p-6 text-red-600">
        {error || "Organization not found"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/organizations"
        className="inline-flex items-center gap-2 text-sm text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to Organizations
      </Link>

      <div>
        <h1 className="text-2xl font-bold">
          {organization.name}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Organization Details
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <Building2 className="text-indigo-600" />

          <p className="mt-3 text-sm text-slate-500">
            Organization Status
          </p>

          <h2 className="mt-1 text-xl font-semibold">
            {organization.status.toUpperCase()}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <Wallet className="text-green-600" />

          <p className="mt-3 text-sm text-slate-500">
            Wallet Balance
          </p>

          <h2 className="mt-1 text-xl font-semibold">
            ₹{organization.wallet?.balance || "0.00"}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <CreditCard className="text-purple-600" />

          <p className="mt-3 text-sm text-slate-500">
            Total Transactions
          </p>

          <h2 className="mt-1 text-xl font-semibold">
            {transactions.length}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Organization Profile
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Email</p>
            <p className="font-medium">{organization.email}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Phone</p>
            <p className="font-medium">
              {organization.phone || "-"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Contact Person</p>
            <p className="font-medium">
              {organization.contact_person || "-"}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Address</p>
            <p className="font-medium">
              {organization.address || "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Enabled Features
        </h2>

        <div className="flex flex-wrap gap-3">
          {organization.sms_enabled && (
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-600">
              SMS Enabled
            </span>
          )}

          {organization.call_transfer_enabled && (
            <span className="rounded-lg bg-purple-50 px-3 py-2 text-sm text-purple-600">
              Call Transfer
            </span>
          )}

          {organization.caller_memory_enabled && (
            <span className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-600">
              Caller Memory
            </span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <div className="p-5">
          <h2 className="text-lg font-semibold">
            Recent Transactions
          </h2>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3">Transaction</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Balance After</th>
              <th className="px-5 py-3">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {transactions.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 text-center text-slate-500"
                >
                  No transactions available
                </td>
              </tr>
            ) : (
              transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-5 py-4">
                    {transaction.description}
                  </td>

                  <td className="px-5 py-4">
                    {transaction.type}
                  </td>

                  <td className="px-5 py-4">
                    ₹{transaction.amount}
                  </td>

                  <td className="px-5 py-4">
                    ₹{transaction.balance_after}
                  </td>

                  <td className="px-5 py-4">
                    {new Date(
                      transaction.created_at
                    ).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
