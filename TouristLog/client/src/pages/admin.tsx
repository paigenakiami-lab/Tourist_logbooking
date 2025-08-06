import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, UserPlus, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminLogin from "@/components/admin-login";
import AdminDashboard from "@/components/admin-dashboard";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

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
              <Link href="/">
                <Button variant="ghost" className="text-green-600 hover:text-green-900">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Tourist Check-in
                </Button>
              </Link>
              <Button variant="default" className="bg-green-600 hover:bg-green-700">
                <Shield className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {!isAuthenticated ? (
          <AdminLogin onSuccess={() => setIsAuthenticated(true)} />
        ) : (
          <AdminDashboard />
        )}
      </div>
    </div>
  );
}
