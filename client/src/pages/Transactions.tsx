import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, TrendingUp, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

export default function Transactions() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: transactionsData, refetch } = trpc.transactions.list.useQuery();

  useEffect(() => {
    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      refetch();
    }, 5000);

    return () => clearInterval(interval);
  }, [refetch]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      airtime: "Airtime",
      data: "Data",
      electricity: "Electricity",
      waec: "WAEC Pins",
      jamb: "JAMB Pins",
      cable: "Cable TV",
      wallet_funding: "Wallet Funding",
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="font-bold text-lg text-gray-900">Transaction History</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="border-green-200 hover:border-green-600"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {transactionsData && transactionsData.length > 0 ? (
          <div className="space-y-4">
            {transactionsData.map((tx) => (
              <Card key={tx.id} className="p-6 border-green-100 hover:border-green-300 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-gray-900">{getTypeLabel(tx.type)}</p>
                        {tx.provider && (
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {tx.provider}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {new Date(tx.createdAt).toLocaleDateString()} at {new Date(tx.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 mb-2">
                      ₦{parseFloat(tx.amount).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusColor(tx.status)}`}>
                      {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Metadata if available */}
                {tx.metadata && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-600">
                      <strong>Reference:</strong> {tx.reference || "N/A"}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center border-green-100">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-4">No transactions yet</p>
            <p className="text-gray-500 mb-6">
              Start by funding your wallet or purchasing a service
            </p>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => navigate("/dashboard")}
            >
              Go to Dashboard
            </Button>
          </Card>
        )}
      </main>
    </div>
  );
}
