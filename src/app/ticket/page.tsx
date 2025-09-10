"use client";

import { useState, useEffect, useMemo } from "react";
import { supabase, getCurrentUserTenantId } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CalendarIcon, Search, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/types/types";
import Container from "@/components/container";

// Simple date formatting function
const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const formatDateRange = (from: Date, to?: Date) => {
  if (to) {
    return `${formatDate(from)} - ${formatDate(to)}`;
  }
  return formatDate(from);
};

export default function TicketPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTickets, setSelectedTickets] = useState<Set<string>>(new Set());
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  // Fetch tickets from Supabase
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const tenantId = await getCurrentUserTenantId();
      
      if (!tenantId) {
        console.error("No tenant ID found");
        return;
      }

      const { data, error } = await supabase
        .from('tickets')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching tickets:', error);
        return;
      }

      setTickets(data || []);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Filter tickets based on search term, date range, status, and severity
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      // Search filter
      const matchesSearch = ticket.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Date range filter
      const ticketDate = new Date(ticket.created_at);
      const matchesDateRange = 
        (!dateRange.from || ticketDate >= dateRange.from) &&
        (!dateRange.to || ticketDate <= dateRange.to);
      
      // Status filter
      const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
      
      // Severity filter
      const matchesSeverity = severityFilter === "all" || ticket.severity === severityFilter;

      return matchesSearch && matchesDateRange && matchesStatus && matchesSeverity;
    });
  }, [tickets, searchTerm, dateRange, statusFilter, severityFilter]);

  // Handle individual ticket selection
  const handleTicketSelect = (ticketId: string, checked: boolean) => {
    const newSelected = new Set(selectedTickets);
    if (checked) {
      newSelected.add(ticketId);
    } else {
      newSelected.delete(ticketId);
    }
    setSelectedTickets(newSelected);
  };

  // Handle select all tickets
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTickets(new Set(filteredTickets.map(ticket => ticket.id)));
    } else {
      setSelectedTickets(new Set());
    }
  };

  // Update ticket status
  const updateTicketStatus = async (ticketId: string, newStatus: Ticket['status']) => {
    try {
      const { error } = await supabase
        .from('tickets')
        .update({ status: newStatus })
        .eq('id', ticketId);

      if (error) {
        console.error('Error updating ticket status:', error);
        return;
      }

      // Update local state
      setTickets(prev => 
        prev.map(ticket => 
          ticket.id === ticketId 
            ? { ...ticket, status: newStatus }
            : ticket
        )
      );
    } catch (error) {
      console.error('Error updating ticket status:', error);
    }
  };

  // Bulk close tickets
  const bulkCloseTickets = async () => {
    if (selectedTickets.size === 0) return;

    try {
      const ticketIds = Array.from(selectedTickets);
      const { error } = await supabase
        .from('tickets')
        .update({ status: 'closed' })
        .in('id', ticketIds);

      if (error) {
        console.error('Error bulk closing tickets:', error);
        return;
      }

      // Update local state
      setTickets(prev => 
        prev.map(ticket => 
          selectedTickets.has(ticket.id)
            ? { ...ticket, status: 'closed' }
            : ticket
        )
      );

      // Clear selection
      setSelectedTickets(new Set());
    } catch (error) {
      console.error('Error bulk closing tickets:', error);
    }
  };

  // Get status badge styling
  const getStatusBadge = (status: Ticket['status']) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'open':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'in_progress':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'closed':
        return `${baseClasses} bg-green-100 text-green-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  // Get severity badge styling
  const getSeverityBadge = (severity: Ticket['severity']) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (severity) {
      case 'critical':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'high':
        return `${baseClasses} bg-orange-100 text-orange-800`;
      case 'medium':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'low':
        return `${baseClasses} bg-green-100 text-green-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  if (loading) {
    return (
      <Container className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading tickets...</p>
        </div>
      </Container>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Container>
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Tickets</h1>
          <p className="text-muted-foreground mt-2">
            Manage and track your support tickets
          </p>
        </div>
      </Container>

      {/* Filters and Search */}
      <Container>
        <div className="bg-card rounded-lg border p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search tickets by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-[280px] justify-start text-left font-normal",
                      !dateRange.from && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange.from ? (
                      formatDateRange(dateRange.from, dateRange.to)
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    defaultMonth={dateRange.from}
                    selected={{
                      from: dateRange.from,
                      to: dateRange.to,
                    }}
                    onSelect={(range) => {
                      setDateRange({
                        from: range?.from,
                        to: range?.to,
                      });
                    }}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>

              {/* Clear Date Filter */}
              {(dateRange.from || dateRange.to) && (
                <Button
                  variant="outline"
                  onClick={() => setDateRange({ from: undefined, to: undefined })}
                >
                  Clear
                </Button>
              )}
            </div>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>

            {/* Severity Filter */}
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Container>

      {/* Bulk Actions */}
      {selectedTickets.size > 0 && (
        <Container>
          <div className="bg-card rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {selectedTickets.size} ticket{selectedTickets.size !== 1 ? 's' : ''} selected
              </span>
              <Button
                variant="destructive"
                onClick={bulkCloseTickets}
                size="sm"
              >
                Close Selected Tickets
              </Button>
            </div>
          </div>
        </Container>
      )}

      {/* Tickets Table */}
      <Container>
        <div className="bg-card rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={
                      filteredTickets.length > 0 && 
                      selectedTickets.size === filteredTickets.length
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-12">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="text-muted-foreground">
                      {tickets.length === 0 ? "No tickets found" : "No tickets match your filters"}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedTickets.has(ticket.id)}
                        onCheckedChange={(checked) => 
                          handleTicketSelect(ticket.id, checked as boolean)
                        }
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {ticket.name}
                    </TableCell>
                    <TableCell>
                      <span className={getStatusBadge(ticket.status)}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={getSeverityBadge(ticket.severity)}>
                        {ticket.severity}
                      </span>
                    </TableCell>
                    <TableCell>
                      {formatDate(new Date(ticket.created_at))}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => updateTicketStatus(ticket.id, 'open')}
                            disabled={ticket.status === 'open'}
                          >
                            Mark as Open
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => updateTicketStatus(ticket.id, 'in_progress')}
                            disabled={ticket.status === 'in_progress'}
                          >
                            Mark as In Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => updateTicketStatus(ticket.id, 'closed')}
                            disabled={ticket.status === 'closed'}
                          >
                            Mark as Closed
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Container>

      {/* Results Summary */}
      <Container>
        <div className="text-sm text-muted-foreground text-center">
          Showing {filteredTickets.length} of {tickets.length} tickets
        </div>
      </Container>
    </div>
  );
}