import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Users, TrendingUp, DollarSign } from "lucide-react";
import { useEffect } from "react";

export default function AdminPanel() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  // Check if user is admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const { data: usersData } = trpc.admin.getAllUsers.useQuery();
  const { data: transactionsData } = trpc.admin.getAllTransactions.useQuery();
  const { data: revenueData } = trpc.admin.getTotalRevenue.useQuery();

  if (user?.role !== "admin") {
    return null;
  }

  const totalUsers = usersData?.length || 0;
  const totalTransactions = transactionsData?.length || 0;
  const successfulTransactions = transactionsData?.filter(t => t.status === "success").length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-900">Admin Panel</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
              </div>
              <Users className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
                <p className="text-3xl font-bold text-gray-900">{totalTransactions}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Successful Transactions</p>
                <p className="text-3xl font-bold text-gray-900">{successfulTransactions}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₦{parseFloat(revenueData || "0").toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
              <DollarSign className="w-10 h-10 text-yellow-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Users Section */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">All Users</h3>
          {usersData && usersData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-green-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Role</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {usersData.map((u) => (
                    <tr key={u.id} className="border-b border-green-100 hover:bg-green-50">
                      <td className="py-3 px-4 text-gray-900">{u.name || "N/A"}</td>
                      <td className="py-3 px-4 text-gray-600">{u.email || "N/A"}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          u.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700"
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="p-8 text-center border-green-100">
              <p className="text-gray-600">No users yet</p>
            </Card>
          )}
        </div>

        {/* Transactions Section */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Recent Transactions</h3>
          {transactionsData && transactionsData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-green-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Provider</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactionsData.slice(0, 20).map((tx) => (
                    <tr key={tx.id} className="border-b border-green-100 hover:bg-green-50">
                      <td className="py-3 px-4 text-gray-900 capitalize">{tx.type.replace("_", " ")}</td>
                      <td className="py-3 px-4 text-gray-600">{tx.provider || "N/A"}</td>
                      <td className="py-3 px-4 text-gray-900 font-semibold">
                        ₦{parseFloat(tx.amount).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          tx.status === "success"
                            ? "bg-green-100 text-green-700"
                            : tx.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="p-8 text-center border-green-100">
              <p className="text-gray-600">No transactions yet</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
