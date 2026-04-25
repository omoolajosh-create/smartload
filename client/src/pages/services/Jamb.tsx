import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2, Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Jamb() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [pinType, setPinType] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [purchasedPins, setPurchasedPins] = useState<string[]>([]);
  const [copiedPin, setCopiedPin] = useState<string | null>(null);

  const { data: walletData } = trpc.wallet.getBalance.useQuery();
  const createTransaction = trpc.transactions.create.useMutation();

  const pinTypes = [
    { id: "profile", name: "JAMB Profile Pin", price: 3500 },
    { id: "mock", name: "JAMB Mock Pin", price: 2500 },
  ];

  const selectedPinType = pinTypes.find(p => p.id === pinType);
  const totalPrice = quantity * (selectedPinType?.price || 0);

  const handleBuyPins = async () => {
    if (!pinType || quantity < 1) {
      toast.error("Please select pin type and quantity");
      return;
    }

    const walletBalance = parseFloat(walletData?.balance || "0");

    if (walletBalance < totalPrice) {
      toast.error("Insufficient wallet balance");
      return;
    }

    setIsLoading(true);
    try {
      // Create transaction
      await createTransaction.mutateAsync({
        type: "jamb",
        provider: "JAMB",
        amount: totalPrice.toString(),
        metadata: JSON.stringify({ pinType, quantity }),
      });

      // Call VTPass API
      const response = await fetch("/api/vtpass/jamb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pinType,
          quantity,
          amount: totalPrice,
        }),
      });

      const data = await response.json();

      if (data.success && data.pins) {
        toast.success("JAMB pins purchased successfully!");
        setPurchasedPins(data.pins);
        setQuantity(1);
      } else {
        toast.error(data.message || "Failed to purchase pins");
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (pin: string) => {
    navigator.clipboard.writeText(pin);
    setCopiedPin(pin);
    toast.success("Pin copied to clipboard");
    setTimeout(() => setCopiedPin(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-900">JAMB Pins</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          {purchasedPins.length === 0 ? (
            <Card className="p-8 border-green-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Purchase JAMB Pins</h2>

              <div className="space-y-6">
                {/* Wallet Balance */}
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-gray-600">Wallet Balance</p>
                  <p className="text-2xl font-bold text-green-600">
                    ₦{parseFloat(walletData?.balance || "0").toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>

                {/* Pin Type Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Select Pin Type
                  </label>
                  <div className="space-y-2">
                    {pinTypes.map((type) => (
                      <Button
                        key={type.id}
                        variant={pinType === type.id ? "default" : "outline"}
                        className={`w-full justify-between ${
                          pinType === type.id
                            ? "bg-green-600 hover:bg-green-700"
                            : "border-2 border-green-200 hover:border-green-600"
                        }`}
                        onClick={() => setPinType(type.id)}
                      >
                        <span>{type.name}</span>
                        <span className="font-semibold">₦{type.price.toLocaleString()}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Quantity Selection */}
                {pinType && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Number of Pins
                    </label>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        className="border-2 border-green-200"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      >
                        −
                      </Button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 text-center px-3 py-2 border-2 border-green-200 rounded-lg focus:outline-none focus:border-green-600"
                      />
                      <Button
                        variant="outline"
                        className="border-2 border-green-200"
                        onClick={() => setQuantity(quantity + 1)}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                )}

                {/* Summary */}
                {pinType && (
                  <Card className="p-4 bg-green-50 border-green-200">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-700">Quantity:</span>
                      <span className="font-semibold text-gray-900">{quantity} pin{quantity !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="flex justify-between border-t border-green-200 pt-2">
                      <span className="font-semibold text-gray-700">Total:</span>
                      <span className="font-bold text-lg text-green-600">₦{totalPrice.toLocaleString()}</span>
                    </div>
                  </Card>
                )}

                {/* Buy Button */}
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg"
                  onClick={handleBuyPins}
                  disabled={isLoading || !pinType}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Buy Pins"
                  )}
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-8 border-green-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Your JAMB Pins</h2>

              <div className="space-y-4 mb-6">
                {purchasedPins.map((pin, index) => (
                  <div key={index} className="p-4 bg-green-50 border-2 border-green-200 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Pin {index + 1}</p>
                      <p className="font-mono font-bold text-gray-900 text-lg">{pin}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(pin)}
                      className={copiedPin === pin ? "bg-green-100 border-green-600" : ""}
                    >
                      {copiedPin === pin ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
                onClick={() => {
                  setPurchasedPins([]);
                  navigate("/dashboard");
                }}
              >
                Back to Dashboard
              </Button>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
