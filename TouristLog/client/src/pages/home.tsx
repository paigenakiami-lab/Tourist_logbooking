import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, UserPlus, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import TouristForm from "@/components/tourist-form";

export default function Home() {
  const [showSuccess, setShowSuccess] = useState(false);

  return (
    <div className="min-h-screen bg-green-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-green-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <BookOpen className="h-8 w-8 text-green-600" />
              <h1 className="text-xl font-semibold text-green-900">Tourist Log Book</h1>
            </div>
            <nav className="flex space-x-4">
              <Button variant="default" className="bg-green-600 hover:bg-green-700">
                <UserPlus className="h-4 w-4 mr-2" />
                Tourist Check-in
              </Button>
              <Link href="/admin">
                <Button variant="ghost" className="text-green-600 hover:text-green-900">
                  <Shield className="h-4 w-4 mr-2" />
                  Admin Panel
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-md mx-auto p-6">
        <div className="bg-white rounded-xl shadow-lg p-8 mt-8">
          <div className="text-center mb-8">
            <UserPlus className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-green-900 mb-2">Welcome!</h2>
            <p className="text-green-600">Please sign in to our tourist log book</p>
          </div>

          <TouristForm onSuccess={() => setShowSuccess(true)} />

          {showSuccess && (
            <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="flex items-center">
                <div className="h-5 w-5 text-emerald-600 mr-3">✓</div>
                <p className="text-emerald-800 font-medium">Successfully signed in! Thank you for visiting.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
