import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Cable() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [provider, setProvider] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [smartCardNumber, setSmartCardNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: walletData } = trpc.wallet.getBalance.useQuery();
  const createTransaction = trpc.transactions.create.useMutation();

  const providers = [
    { id: "dstv", name: "DSTV" },
    { id: "gotv", name: "GOtv" },
    { id: "startimes", name: "Startimes" },
  ];

  const packages: Record<string, Array<{ id: string; name: string; price: number }>> = {
    dstv: [
      { id: "dstv_padi", name: "Padi (₦3,500)", price: 3500 },
      { id: "dstv_yanga", name: "Yanga (₦5,000)", price: 5000 },
      { id: "dstv_compact", name: "Compact (₦10,000)", price: 10000 },
      { id: "dstv_compact_plus", name: "Compact Plus (₦15,000)", price: 15000 },
      { id: "dstv_premium", name: "Premium (₦25,000)", price: 25000 },
    ],
    gotv: [
      { id: "gotv_lite", name: "Lite (₦1,500)", price: 1500 },
      { id: "gotv_plus", name: "Plus (₦3,500)", price: 3500 },
      { id: "gotv_max", name: "Max (₦7,500)", price: 7500 },
    ],
    startimes: [
      { id: "startimes_basic", name: "Basic (₦1,000)", price: 1000 },
      { id: "startimes_classic", name: "Classic (₦2,500)", price: 2500 },
      { id: "startimes_smart", name: "Smart (₦5,000)", price: 5000 },
    ],
  };

  const currentPackages = provider ? packages[provider] : [];
  const selectedPackageData = currentPackages.find(p => p.id === selectedPackage);

  const handleBuySubscription = async () => {
    if (!provider || !selectedPackage || !smartCardNumber) {
      toast.error("Please fill in all fields");
      return;
    }

    const walletBalance = parseFloat(walletData?.balance || "0");
    const purchaseAmount = selectedPackageData?.price || 0;

    if (walletBalance < purchaseAmount) {
      toast.error("Insufficient wallet balance");
      return;
    }

    setIsLoading(true);
    try {
      // Create transaction
      await createTransaction.mutateAsync({
        type: "cable",
        provider: provider.toUpperCase(),
        amount: purchaseAmount.toString(),
        metadata: JSON.stringify({ smartCardNumber, packageId: selectedPackage }),
      });

      // Call VTPass API
      const response = await fetch("/api/vtpass/cable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          packageId: selectedPackage,
          smartCardNumber,
          amount: purchaseAmount,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Cable subscription activated successfully!");
        setProvider("");
        setSelectedPackage(null);
        setSmartCardNumber("");
        setTimeout(() => navigate("/dashboard"), 2000);
      } else {
        toast.error(data.message || "Failed to activate subscription");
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
          <h1 className="font-bold text-lg text-gray-900">Cable TV Subscriptions</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 border-green-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Subscribe to Cable TV</h2>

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
                      onClick={() => {
                        setProvider(prov.id);
                        setSelectedPackage(null);
                      }}
                    >
                      {prov.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Packages */}
              {provider && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Package
                  </label>
                  <div className="grid gap-3">
                    {currentPackages.map((pkg) => (
                      <Button
                        key={pkg.id}
                        variant="outline"
                        className={`p-4 h-auto flex items-center justify-between border-2 ${
                          selectedPackage === pkg.id
                            ? "border-green-600 bg-green-50"
                            : "border-green-200 hover:border-green-600"
                        }`}
                        onClick={() => setSelectedPackage(pkg.id)}
                      >
                        <span className="text-left font-semibold text-gray-900">{pkg.name}</span>
                        {selectedPackage === pkg.id && (
                          <Check className="w-5 h-5 text-green-600" />
                        )}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Smart Card Number */}
              {provider && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Smart Card / Account Number
                  </label>
                  <input
                    type="text"
                    value={smartCardNumber}
                    onChange={(e) => setSmartCardNumber(e.target.value)}
                    placeholder="Enter smart card number"
                    className="w-full px-4 py-3 border-2 border-green-200 rounded-lg focus:outline-none focus:border-green-600"
                  />
                </div>
              )}

              {/* Summary */}
              {selectedPackageData && (
                <Card className="p-4 bg-green-50 border-green-200">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Package:</span>
                    <span className="font-semibold text-gray-900">{selectedPackageData.name}</span>
                  </div>
                  <div className="flex justify-between border-t border-green-200 pt-2">
                    <span className="font-semibold text-gray-700">Total:</span>
                    <span className="font-bold text-lg text-green-600">₦{selectedPackageData.price.toLocaleString()}</span>
                  </div>
                </Card>
              )}

              {/* Subscribe Button */}
              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg"
                onClick={handleBuySubscription}
                disabled={isLoading || !provider || !selectedPackage || !smartCardNumber}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Subscribe"
                )}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
