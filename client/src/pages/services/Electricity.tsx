import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Electricity() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [provider, setProvider] = useState("");
  const [meterNumber, setMeterNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: walletData } = trpc.wallet.getBalance.useQuery();
  const createTransaction = trpc.transactions.create.useMutation();

  const providers = [
    { id: "phcn", name: "PHCN" },
    { id: "aedc", name: "AEDC" },
    { id: "ikedc", name: "IKEDC" },
  ];

  const handleBuyElectricity = async () => {
    if (!provider || !meterNumber || !amount) {
      toast.error("Please fill in all fields");
      return;
    }

    const walletBalance = parseFloat(walletData?.balance || "0");
    const purchaseAmount = parseFloat(amount);

    if (walletBalance < purchaseAmount) {
      toast.error("Insufficient wallet balance");
      return;
    }

    setIsLoading(true);
    try {
      // Create transaction
      await createTransaction.mutateAsync({
        type: "electricity",
        provider: provider.toUpperCase(),
        amount: amount,
        metadata: JSON.stringify({ meterNumber }),
      });

      // Call VTPass API
      const response = await fetch("/api/vtpass/electricity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          meterNumber,
          amount: parseFloat(amount),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Electricity token generated successfully!");
        setProvider("");
        setMeterNumber("");
        setAmount("");
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
        toast.error(data.message || "Failed to generate token");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-900">Electricity Bills</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card className="p-8 border-green-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Pay Electricity Bill</h2>

            <div className="space-y-6">
              {/* Wallet Balance */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-gray-600">Wallet Balance</p>
                <p className="text-2xl font-bold text-green-600">
                  ₦{parseFloat(walletData?.balance || "0").toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              {/* Provider Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Provider
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {providers.map((prov) => (
                    <Button
                      key={prov.id}
                      variant={provider === prov.id ? "default" : "outline"}
                      className={provider === prov.id ? "bg-green-600 hover:bg-green-700" : "border-2 border-green-200"}
                      onClick={() => setProvider(prov.id)}
                    >
                      {prov.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Meter Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Meter Number
                </label>
                <input
                  type="text"
                  value={meterNumber}
                  onChange={(e) => setMeterNumber(e.target.value)}
                  placeholder="Enter meter number"
                  className="w-full px-4 py-3 border-2 border-green-200 rounded-lg focus:outline-none focus:border-green-600"
                />
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Amount (₦)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-gray-600 font-semibold">₦</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 border-2 border-green-200 rounded-lg focus:outline-none focus:border-green-600"
                  />
                </div>
              </div>

              {/* Quick Amount Buttons */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Quick amounts:</p>
                <div className="grid grid-cols-3 gap-2">
                  {quickAmounts.map((quickAmount) => (
                    <Button
                      key={quickAmount}
                      variant="outline"
                      className="border-green-200 hover:border-green-600 hover:bg-green-50 text-sm"
                      onClick={() => setAmount(quickAmount.toString())}
                    >
                      ₦{(quickAmount / 1000).toFixed(0)}k
                    </Button>
                  ))}
                </div>
              </div>

              {/* Buy Button */}
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg"
                onClick={handleBuyElectricity}
                disabled={isLoading || !provider || !meterNumber || !amount}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Generate Token"
                )}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
