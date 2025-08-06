import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Eye, Trash2, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Tourist } from "@shared/schema";

interface DataTableProps {
  data: Tourist[];
  isLoading: boolean;
  onRefresh: () => void;
}

type SortConfig = {
  key: keyof Tourist | null;
  direction: 'asc' | 'desc';
};

export default function DataTable({ data, isLoading, onRefresh }: DataTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteTouristMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/tourists/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tourists"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Tourist entry deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete tourist entry.",
        variant: "destructive",
      });
    },
  });

  const handleSort = (key: keyof Tourist) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    
    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const getSortIcon = (columnKey: keyof Tourist) => {
    if (sortConfig.key !== columnKey) {
      return <ChevronsUpDown className="h-4 w-4" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />;
  };

  const formatDate = (timestamp: Date | string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      'bg-green-600',
      'bg-red-600', 
      'bg-green-700',
      'bg-red-700',
      'bg-green-800',
      'bg-red-800'
    ];
    const index = name.length % colors.length;
    return colors[index];
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tourist Log Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-green-500">Loading...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tourist Log Entries</CardTitle>
        <p className="text-sm text-green-600">Click column headers to sort</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-green-50">
                <TableHead 
                  className="cursor-pointer hover:bg-green-100"
                  onClick={() => handleSort('controlNumber')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Control #</span>
                    {getSortIcon('controlNumber')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-green-100"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Name</span>
                    {getSortIcon('name')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-green-100"
                  onClick={() => handleSort('phone')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Phone</span>
                    {getSortIcon('phone')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-green-100"
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Email</span>
                    {getSortIcon('email')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-green-100"
                  onClick={() => handleSort('timestamp')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date & Time</span>
                    {getSortIcon('timestamp')}
                  </div>
                </TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-green-500">
                    No tourist entries found
                  </TableCell>
                </TableRow>
              ) : (
                sortedData.map((tourist) => (
                  <TableRow key={tourist.id} className="hover:bg-green-50">
                    <TableCell>
                      <div className="text-sm font-medium text-green-900">
                        {tourist.controlNumber || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <div className={`h-8 w-8 ${getAvatarColor(tourist.name)} rounded-full flex items-center justify-center`}>
                          <span className="text-white text-sm font-medium">
                            {getInitials(tourist.name)}
                          </span>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-green-900">
                            {tourist.name}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-green-900">{tourist.phone}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-green-900">{tourist.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-green-900">
                        {formatDate(tourist.timestamp)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:text-green-900"
                          onClick={() => {
                            toast({
                              title: "Tourist Details",
                              description: `Control #: ${tourist.controlNumber || 'N/A'}\nName: ${tourist.name}\nPhone: ${tourist.phone}\nEmail: ${tourist.email}\nChecked in: ${formatDate(tourist.timestamp)}`,
                            });
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-900"
                          onClick={() => deleteTouristMutation.mutate(tourist.id)}
                          disabled={deleteTouristMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Table Footer */}
        {sortedData.length > 0 && (
          <div className="bg-green-50 px-6 py-4 border-t border-green-200 rounded-b-lg mt-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-green-600">
                Showing {sortedData.length} entries
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
