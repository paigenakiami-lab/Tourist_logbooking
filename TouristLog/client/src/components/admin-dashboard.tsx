import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Calendar, Clock, TrendingUp, Download, RefreshCw, Search } from "lucide-react";
import DataTable from "@/components/data-table";
import { useToast } from "@/hooks/use-toast";
import type { Tourist } from "@shared/schema";

interface AdminStats {
  totalVisitors: number;
  todayVisitors: number;
  weekVisitors: number;
  monthVisitors: number;
}

export default function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: tourists = [], isLoading: touristsLoading, refetch } = useQuery<Tourist[]>({
    queryKey: ["/api/tourists"],
  });

  const handleExportData = async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Tourist Log Book Report', 14, 22);
    
    // Date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 32);
    
    // Summary stats
    if (stats) {
      doc.text(`Total Visitors: ${stats.totalVisitors}`, 14, 42);
      doc.text(`Today's Visitors: ${stats.todayVisitors}`, 14, 52);
      doc.text(`This Week: ${stats.weekVisitors}`, 14, 62);
      doc.text(`This Month: ${stats.monthVisitors}`, 14, 72);
    }
    
    // Table headers
    let yPosition = 90;
    doc.setFontSize(10);
    doc.text('Control #', 14, yPosition);
    doc.text('Name', 50, yPosition);
    doc.text('Phone', 100, yPosition);
    doc.text('Email', 140, yPosition);
    doc.text('Date/Time', 180, yPosition);
    
    // Table data
    yPosition += 10;
    filteredTourists.slice(0, 50).forEach((tourist: Tourist) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(tourist.controlNumber || '', 14, yPosition);
      doc.text(tourist.name.substring(0, 15), 50, yPosition);
      doc.text(tourist.phone.substring(0, 12), 100, yPosition);
      doc.text(tourist.email.substring(0, 25), 140, yPosition);
      doc.text(new Date(tourist.timestamp).toLocaleDateString(), 180, yPosition);
      yPosition += 8;
    });
    
    // Save PDF
    doc.save(`tourist-log-${new Date().toISOString().split('T')[0]}.pdf`);
    
    toast({
      title: "PDF Export Complete",
      description: "Tourist data has been exported as PDF successfully.",
    });
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Data Refreshed",
      description: "Tourist data has been updated.",
    });
  };

  const filteredTourists = tourists.filter((tourist: Tourist) => {
    const matchesSearch = !searchQuery || 
      tourist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tourist.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tourist.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tourist.controlNumber && tourist.controlNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesDate = !dateFilter || 
      new Date(tourist.timestamp).toISOString().split('T')[0] === dateFilter;
    
    return matchesSearch && matchesDate;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-green-900">Admin Dashboard</h2>
          <p className="text-green-600 mt-1">Manage tourist log entries and view statistics</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Button onClick={handleExportData} className="bg-green-600 hover:bg-green-700">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={handleRefresh} className="border-green-300 text-green-600 hover:bg-green-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-green-600">Total Visitors</p>
                <p className="text-2xl font-bold text-green-900">
                  {statsLoading ? "..." : stats?.totalVisitors || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <Calendar className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-red-600">Today's Visitors</p>
                <p className="text-2xl font-bold text-red-900">
                  {statsLoading ? "..." : stats?.todayVisitors || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-green-600">This Week</p>
                <p className="text-2xl font-bold text-green-900">
                  {statsLoading ? "..." : stats?.weekVisitors || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-red-600">This Month</p>
                <p className="text-2xl font-bold text-red-900">
                  {statsLoading ? "..." : stats?.monthVisitors || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-400 h-4 w-4" />
                <Input
                  placeholder="Search by name, phone, email, or control number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-green-300 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="sm:w-auto border-green-300 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                setSearchQuery("");
                setDateFilter("");
              }}
              className="text-green-600 hover:text-green-900"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <DataTable 
        data={filteredTourists} 
        isLoading={touristsLoading}
        onRefresh={refetch}
      />
    </div>
  );
}
