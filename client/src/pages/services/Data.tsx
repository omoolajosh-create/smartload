import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Data() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [network, setNetwork] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { data: walletData } = trpc.wallet.getBalance.useQuery();
  const createTransaction = trpc.transactions.create.useMutation();

  const networks = [
    { id: "mtn", name: "MTN" },
    { id: "airtel", name: "Airtel" },
    { id: "glo", name: "Glo" },
    { id: "9mobile", name: "9Mobile" },
  ];

  const dataPlans: Record<string, Array<{ id: string; name: string; price: number }>> = {
    mtn: [
      { id: "mtn_100mb", name: "100MB - 1 Day", price: 100 },
      { id: "mtn_500mb", name: "500MB - 7 Days", price: 500 },
      { id: "mtn_1gb", name: "1GB - 30 Days", price: 1000 },
      { id: "mtn_2gb", name: "2GB - 30 Days", price: 2000 },
      { id: "mtn_5gb", name: "5GB - 30 Days", price: 5000 },
    ],
    airtel: [
      { id: "airtel_100mb", name: "100MB - 1 Day", price: 100 },
      { id: "airtel_500mb", name: "500MB - 7 Days", price: 500 },
      { id: "airtel_1gb", name: "1GB - 30 Days", price: 1000 },
      { id: "airtel_2gb", name: "2GB - 30 Days", price: 2000 },
      { id: "airtel_5gb", name: "5GB - 30 Days", price: 5000 },
    ],
    glo: [
      { id: "glo_100mb", name: "100MB - 1 Day", price: 100 },
      { id: "glo_500mb", name: "500MB - 7 Days", price: 500 },
      { id: "glo_1gb", name: "1GB - 30 Days", price: 1000 },
      { id: "glo_2gb", name: "2GB - 30 Days", price: 2000 },
      { id: "glo_5gb", name: "5GB - 30 Days", price: 5000 },
    ],
    "9mobile": [
      { id: "9mobile_100mb", name: "100MB - 1 Day", price: 100 },
      { id: "9mobile_500mb", name: "500MB - 7 Days", price: 500 },
      { id: "9mobile_1gb", name: "1GB - 30 Days", price: 1000 },
      { id: "9mobile_2gb", name: "2GB - 30 Days", price: 2000 },
      { id: "9mobile_5gb", name: "5GB - 30 Days", price: 5000 },
    ],
  };

  const currentPlans = network ? dataPlans[network] : [];
  const selectedPlanData = currentPlans.find(p => p.id === selectedPlan);

  const handleBuyData = async () => {
    if (!network || !selectedPlan) {
      toast.error("Please select a network and plan");
      return;
    }

    const walletBalance = parseFloat(walletData?.balance || "0");
    const purchaseAmount = selectedPlanData?.price || 0;

    if (walletBalance < purchaseAmount) {
      toast.error("Insufficient wallet balance");
      return;
    }

    setIsLoading(true);
    try {
      // Create transaction
      await createTransaction.mutateAsync({
        type: "data",
        provider: network.toUpperCase(),
        amount: purchaseAmount.toString(),
        metadata: JSON.stringify({ planId: selectedPlan, planName: selectedPlanData?.name }),
      });

      // Call VTPass API
      const response = await fetch("/api/vtpass/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          network,
          planId: selectedPlan,
          amount: purchaseAmount,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Data plan purchased successfully!");
        setNetwork("");
        setSelectedPlan(null);
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
        toast.error(data.message || "Failed to purchase data");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-900">Buy Data</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 border-green-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Purchase Data Plan</h2>

            <div className="space-y-6">
              {/* Wallet Balance */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-gray-600">Wallet Balance</p>
                <p className="text-2xl font-bold text-green-600">
                  ₦{parseFloat(walletData?.balance || "0").toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              {/* Network Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Network
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {networks.map((net) => (
                    <Button
                      key={net.id}
                      variant={network === net.id ? "default" : "outline"}
                      className={network === net.id ? "bg-green-600 hover:bg-green-700" : "border-2 border-green-200"}
                      onClick={() => {
                        setNetwork(net.id);
                        setSelectedPlan(null);
                      }}
                    >
                      {net.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Data Plans */}
              {network && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Data Plan
                  </label>
                  <div className="grid gap-3">
                    {currentPlans.map((plan) => (
                      <Button
                        key={plan.id}
                        variant="outline"
                        className={`p-4 h-auto flex items-center justify-between border-2 ${
                          selectedPlan === plan.id
                            ? "border-green-600 bg-green-50"
                            : "border-green-200 hover:border-green-600"
                        }`}
                        onClick={() => setSelectedPlan(plan.id)}
                      >
                        <span className="text-left">
                          <p className="font-semibold text-gray-900">{plan.name}</p>
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-green-600">₦{plan.price.toLocaleString()}</span>
                          {selectedPlan === plan.id && (
                            <Check className="w-5 h-5 text-green-600" />
                          )}
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              {selectedPlanData && (
                <Card className="p-4 bg-green-50 border-green-200">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Plan:</span>
                    <span className="font-semibold text-gray-900">{selectedPlanData.name}</span>
                  </div>
                  <div className="flex justify-between border-t border-green-200 pt-2">
                    <span className="font-semibold text-gray-700">Total:</span>
                    <span className="font-bold text-lg text-green-600">₦{selectedPlanData.price.toLocaleString()}</span>
                  </div>
                </Card>
              )}

              {/* Buy Button */}
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg"
                onClick={handleBuyData}
                disabled={isLoading || !network || !selectedPlan}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Buy Data"
                )}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
