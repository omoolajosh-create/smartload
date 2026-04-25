import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Smartphone, Zap, BookOpen, TrendingUp, LogOut, Plus, History, Settings } from "lucide-react";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [walletBalance, setWalletBalance] = useState("0");

  // Get wallet balance
  const { data: walletData } = trpc.wallet.getBalance.useQuery();
  const { data: transactionsData } = trpc.transactions.list.useQuery();

  useEffect(() => {
    if (walletData?.balance) {
      setWalletBalance(walletData.balance);
    }
  }, [walletData]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const services = [
    {
      icon: Smartphone,
      title: "Buy Airtime",
      path: "/services/airtime",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: Zap,
      title: "Buy Data",
      path: "/services/data",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: TrendingUp,
      title: "Electricity",
      path: "/services/electricity",
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      icon: BookOpen,
      title: "WAEC Pins",
      path: "/services/waec",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: BookOpen,
      title: "JAMB Pins",
      path: "/services/jamb",
      color: "bg-red-100 text-red-600",
    },
    {
      icon: Zap,
      title: "Cable TV",
      path: "/services/cable",
      color: "bg-indigo-100 text-indigo-600",
    },
  ];

  const recentTransactions = transactionsData?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <h1 className="font-bold text-lg text-gray-900">SmartLoad</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/settings")}>
              <Settings className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600 hover:text-red-700">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name || "User"}!
          </h2>
          <p className="text-gray-600">Manage your wallet and services</p>
        </div>

        {/* Wallet Balance Card */}
        <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white p-8 mb-8 border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 mb-2">Wallet Balance</p>
              <h3 className="text-4xl font-bold">₦{parseFloat(walletBalance).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            </div>
            <Button
              className="bg-white text-green-600 hover:bg-green-50"
              onClick={() => navigate("/fund-wallet")}
            >
              <Plus className="w-5 h-5 mr-2" />
              Fund Wallet
            </Button>
          </div>
        </Card>

        {/* Services Grid */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Quick Services</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Button
                  key={index}
                  variant="outline"
                  className="h-auto p-6 flex flex-col items-center gap-3 border-2 hover:border-green-600 hover:bg-green-50"
                  onClick={() => navigate(service.path)}
                >
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${service.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-gray-900">{service.title}</span>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Recent Transactions</h3>
            <Button variant="outline" onClick={() => navigate("/transactions")}>
              <History className="w-5 h-5 mr-2" />
              View All
            </Button>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <Card key={tx.id} className="p-4 flex items-center justify-between border-green-100 hover:border-green-300">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 capitalize">{tx.type.replace("_", " ")}</p>
                      <p className="text-sm text-gray-600">{new Date(tx.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₦{parseFloat(tx.amount).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      tx.status === "success" ? "bg-green-100 text-green-700" :
                      tx.status === "failed" ? "bg-red-100 text-red-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center border-green-100">
              <p className="text-gray-600">No transactions yet. Start by funding your wallet!</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
