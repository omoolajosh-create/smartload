import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowLeft, BookOpen, ExternalLink } from "lucide-react";

export default function EbookStore() {
  const [, navigate] = useLocation();

  const products = [
    {
      title: "WAEC Past Questions Bundle",
      description: "Comprehensive collection of WAEC past questions covering all subjects from 2015-2024",
      subjects: ["English", "Mathematics", "Physics", "Chemistry", "Biology", "Economics"],
    },
    {
      title: "JAMB Past Questions & Solutions",
      description: "Complete JAMB past questions with detailed solutions and explanations",
      subjects: ["English", "Mathematics", "Physics", "Chemistry", "Biology"],
    },
    {
      title: "Study Guides & Notes",
      description: "Detailed study guides and notes for various subjects to aid your preparation",
      subjects: ["All Subjects"],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-900">Ebook Store</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Ace Your Exams with Our Digital Study Materials
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Access comprehensive WAEC and JAMB past questions, study guides, and expert materials to help you prepare for success.
          </p>
          <Button
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={() => window.open("https://payhip.com/SmartpathDigitalWorks", "_blank")}
          >
            <ExternalLink className="w-5 h-5 mr-2" />
            Visit Payhip Store
          </Button>
        </div>

        {/* Products Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {products.map((product, index) => (
            <Card key={index} className="p-6 border-green-100 hover:border-green-300 hover:shadow-lg transition-all">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{product.title}</h3>
              <p className="text-gray-600 mb-4">{product.description}</p>
              <div className="mb-6">
                <p className="text-sm font-semibold text-gray-700 mb-2">Subjects Covered:</p>
                <div className="flex flex-wrap gap-2">
                  {product.subjects.map((subject, idx) => (
                    <span key={idx} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Features Section */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Why Choose Our Store?</h3>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { title: "Comprehensive", description: "Complete coverage of all exam topics" },
              { title: "Updated", description: "Latest past questions and materials" },
              { title: "Affordable", description: "Competitive pricing for all budgets" },
              { title: "Instant Access", description: "Download immediately after purchase" },
            ].map((feature, index) => (
              <Card key={index} className="p-6 border-green-100 text-center">
                <p className="font-bold text-gray-900 mb-2">{feature.title}</p>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white p-12 text-center border-0">
          <h3 className="text-3xl font-bold mb-4">Ready to Prepare?</h3>
          <p className="text-lg text-green-100 mb-8 max-w-2xl mx-auto">
            Start your exam preparation journey with our comprehensive study materials. Available on Payhip with instant access.
          </p>
          <Button
            size="lg"
            className="bg-white text-green-600 hover:bg-green-50"
            onClick={() => window.open("https://payhip.com/SmartpathDigitalWorks", "_blank")}
          >
            <ExternalLink className="w-5 h-5 mr-2" />
            Browse All Products
          </Button>
        </Card>

        {/* Info Section */}
        <div className="mt-12 grid md:grid-cols-2 gap-8">
          <Card className="p-8 border-green-100">
            <h4 className="text-xl font-bold text-gray-900 mb-4">WAEC Materials</h4>
            <p className="text-gray-600 mb-4">
              Our WAEC collection includes past questions from multiple years, covering all subjects and topics. Each question comes with detailed solutions and explanations to help you understand the concepts better.
            </p>
            <Button
              variant="outline"
              className="border-green-600 text-green-600 hover:bg-green-50"
              onClick={() => window.open("https://payhip.com/SmartpathDigitalWorks", "_blank")}
            >
              View WAEC Materials
            </Button>
          </Card>

          <Card className="p-8 border-green-100">
            <h4 className="text-xl font-bold text-gray-900 mb-4">JAMB Materials</h4>
            <p className="text-gray-600 mb-4">
              Access comprehensive JAMB past questions with solutions, mock exams, and study guides. Our materials are updated regularly to reflect the latest JAMB exam patterns and requirements.
            </p>
            <Button
              variant="outline"
              className="border-green-600 text-green-600 hover:bg-green-50"
              onClick={() => window.open("https://payhip.com/SmartpathDigitalWorks", "_blank")}
            >
              View JAMB Materials
            </Button>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-4">
            All ebook materials are hosted on Payhip and available for instant download after purchase.
          </p>
          <p className="text-sm">
            &copy; 2024 SmartLoad by Smartpath Digital Works. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
