import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Smartphone, Zap, BookOpen, TrendingUp, ArrowRight, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      window.location.href = getLoginUrl();
    }
  };

  const services = [
    {
      icon: Smartphone,
      title: "Buy Airtime",
      description: "Instant airtime for MTN, Airtel, Glo, and 9mobile",
    },
    {
      icon: Zap,
      title: "Buy Data",
      description: "Fast and affordable data plans for all networks",
    },
    {
      icon: TrendingUp,
      title: "Utility Bills",
      description: "Pay electricity bills and get tokens instantly",
    },
    {
      icon: BookOpen,
      title: "Education Pins",
      description: "WAEC, JAMB, and other exam pins",
    },
    {
      icon: Zap,
      title: "Cable TV",
      description: "DSTV, GOtv, and Startimes subscriptions",
    },
    {
      icon: TrendingUp,
      title: "Digital Store",
      description: "Access WAEC and JAMB past questions",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900">SmartLoad</h1>
              <p className="text-xs text-gray-600">by Smartpath Digital Works</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button onClick={() => navigate("/dashboard")} className="bg-green-600 hover:bg-green-700">
                Dashboard
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => window.location.href = getLoginUrl()}>
                  Login
                </Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={() => window.location.href = getLoginUrl()}>
                  Register
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 container mx-auto px-4 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-5xl md:text-6xl font-bold text-gray-900">
                <span className="text-green-600">Load</span> Smart.
              </h2>
              <h2 className="text-5xl md:text-6xl font-bold text-gray-900">
                <span className="text-green-600">Live</span> Smart.
              </h2>
            </div>
            <p className="text-xl text-gray-600">
              Your all-in-one platform for airtime, data, utility bills, and digital services. Fast, secure, and reliable.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={handleGetStarted}
              >
                Get Started
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-green-600 text-green-600 hover:bg-green-50"
                onClick={() => window.open("https://payhip.com/SmartpathDigitalWorks", "_blank")}
              >
                Visit Ebook Store
                <ExternalLink className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Hero Illustration */}
          <div className="hidden md:flex justify-center">
            <div className="relative w-full max-w-md h-96 bg-gradient-to-br from-green-100 to-green-50 rounded-3xl flex items-center justify-center border-2 border-green-200">
              <div className="text-center space-y-4">
                <Smartphone className="w-24 h-24 text-green-600 mx-auto" />
                <p className="text-gray-600 font-semibold">Smart Financial Services</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="bg-white py-16 md:py-24 border-t border-green-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Services
            </h3>
            <p className="text-lg text-gray-600">
              Everything you need in one secure platform
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow border-green-100 hover:border-green-300">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">{service.title}</h4>
                      <p className="text-sm text-gray-600">{service.description}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ebook Store CTA Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-700 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h3 className="text-3xl md:text-4xl font-bold text-white">
                Ace Your Exams
              </h3>
              <p className="text-lg text-green-100">
                Access comprehensive WAEC and JAMB past questions, study materials, and expert guides to help you prepare for success.
              </p>
              <Button
                size="lg"
                className="bg-white text-green-600 hover:bg-green-50"
                onClick={() => window.open("https://payhip.com/SmartpathDigitalWorks", "_blank")}
              >
                Browse Ebook Store
                <ExternalLink className="ml-2 w-5 h-5" />
              </Button>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="relative w-full max-w-sm h-80 bg-white/10 rounded-2xl flex items-center justify-center border-2 border-white/20">
                <div className="text-center space-y-4">
                  <BookOpen className="w-20 h-20 text-white mx-auto" />
                  <p className="text-white font-semibold">Digital Study Materials</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 md:py-24 container mx-auto px-4">
        <div className="text-center mb-12">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose SmartLoad?
          </h3>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { number: "24/7", label: "Always Available" },
            { number: "100%", label: "Secure & Encrypted" },
            { number: "Instant", label: "Fast Processing" },
            { number: "Best", label: "Competitive Rates" },
          ].map((item, index) => (
            <Card key={index} className="p-6 text-center border-green-100 hover:border-green-300 hover:shadow-lg transition-all">
              <p className="text-3xl font-bold text-green-600 mb-2">{item.number}</p>
              <p className="text-gray-600 font-medium">{item.label}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-green-50 py-16 md:py-24 border-t border-green-100">
        <div className="container mx-auto px-4 text-center space-y-6">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900">
            Ready to Load Smart?
          </h3>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join thousands of users who trust SmartLoad for their daily transactions
          </p>
          <Button
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={handleGetStarted}
          >
            Create Your Account
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-white mb-4">SmartLoad</h4>
              <p className="text-sm">Load Smart. Live Smart.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Services</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Airtime</a></li>
                <li><a href="#" className="hover:text-white">Data</a></li>
                <li><a href="#" className="hover:text-white">Utilities</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Privacy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="https://payhip.com/SmartpathDigitalWorks" target="_blank" rel="noopener noreferrer" className="hover:text-white">Ebook Store</a></li>
                <li><a href="#" className="hover:text-white">FAQ</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 SmartLoad by Smartpath Digital Works. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
