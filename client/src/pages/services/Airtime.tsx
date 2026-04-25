import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Airtime() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [network, setNetwork] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: walletData } = trpc.wallet.getBalance.useQuery();
  const createTransaction = trpc.transactions.create.useMutation();

  const networks = [
    { id: "mtn", name: "MTN", color: "bg-yellow-100 text-yellow-700" },
    { id: "airtel", name: "Airtel", color: "bg-red-100 text-red-700" },
    { id: "glo", name: "Glo", color: "bg-green-100 text-green-700" },
    { id: "9mobile", name: "9Mobile", color: "bg-blue-100 text-blue-700" },
  ];

  const handleBuyAirtime = async () => {
    if (!network || !phone || !amount) {
      toast.error("Please fill in all fields");
      return;
    }

    if (phone.length < 10) {
      toast.error("Please enter a valid phone number");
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
        type: "airtime",
        provider: network.toUpperCase(),
        amount: amount,
        metadata: JSON.stringify({ phone, network }),
      });

      // Call VTPass API
      const response = await fetch("/api/vtpass/airtime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          network,
          phone,
          amount: parseFloat(amount),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Airtime purchased successfully!");
        setNetwork("");
        setPhone("");
        setAmount("");
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
        toast.error(data.message || "Failed to purchase airtime");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickAmounts = [100, 200, 500, 1000, 2000, 5000];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-900">Buy Airtime</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card className="p-8 border-green-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Purchase Airtime</h2>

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
                <div className="grid grid-cols-2 gap-3">
                  {networks.map((net) => (
                    <Button
                      key={net.id}
                      variant={network === net.id ? "default" : "outline"}
                      className={network === net.id ? "bg-green-600 hover:bg-green-700" : "border-2 border-green-200"}
                      onClick={() => setNetwork(net.id)}
                    >
                      {net.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="08012345678"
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
                      className="border-green-200 hover:border-green-600 hover:bg-green-50"
                      onClick={() => setAmount(quickAmount.toString())}
                    >
                      ₦{quickAmount}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Buy Button */}
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg"
                onClick={handleBuyAirtime}
                disabled={isLoading || !network || !phone || !amount}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Buy Airtime"
                )}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
