import React, { useState } from 'react';
import { Layout } from '../Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { 
  Search,
  Filter,
  MoreHorizontal,
  AlertTriangle,
  Clock,
  CheckCircle,
  User,
  Calendar,
  ArrowUpDown,
  FileText,
  Plus
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';

type UserType = 'user' | 'admin';
type Page = 'dashboard' | 'submit' | 'tickets' | 'insights' | 'users' | 'timeline';

interface AdminTicketsProps {
  currentUser: UserType;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

interface Ticket {
  id: string;
  title: string;
  customer: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved';
  assignedTo: string;
  department: string;
  date: string;
  lastUpdate: string;
  progress: number;
  progressLogs: ProgressLog[];
}

interface ProgressLog {
  id: string;
  timestamp: string;
  message: string;
  author: string;
  type: 'update' | 'status_change' | 'assignment';
}

export function AdminTickets({ currentUser, currentPage, onNavigate, onLogout }: AdminTicketsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [progressDialogOpen, setProgressDialogOpen] = useState(false);
  const [selectedTicketForProgress, setSelectedTicketForProgress] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState('');
  const [progressType, setProgressType] = useState<'update' | 'status_change' | 'assignment'>('update');

  const mockTickets: Ticket[] = [
    {
      id: 'T-089',
      title: 'Payment gateway error during checkout',
      customer: 'Priya Sharma',
      category: 'Billing & Payment',
      priority: 'high',
      status: 'open',
      assignedTo: 'Rohit Kumar',
      department: 'Technical',
      date: '2024-01-16',
      lastUpdate: '2024-01-16',
      progress: 25,
      progressLogs: [
        {
          id: 'pl-1',
          timestamp: '2024-01-16 10:30',
          message: 'Ticket assigned to technical team',
          author: 'Deepika Patel',
          type: 'assignment'
        }
      ]
    },
    {
      id: 'T-088',
      title: 'Delivery delay notification not received',
      customer: 'Vikram Singh',
      category: 'Delivery Issues',
      priority: 'medium',
      status: 'in-progress',
      assignedTo: 'Anita Reddy',
      department: 'Operations',
      date: '2024-01-15',
      lastUpdate: '2024-01-16',
      progress: 60,
      progressLogs: [
        {
          id: 'pl-2',
          timestamp: '2024-01-16 14:20',
          message: 'Investigating delivery system logs',
          author: 'Anita Reddy',
          type: 'update'
        }
      ]
    },
    {
      id: 'T-087',
      title: 'Account access issue after password reset',
      customer: 'Rajesh Gupta',
      category: 'Technical Problems',
      priority: 'high',
      status: 'resolved',
      assignedTo: 'Kiran Mehta',
      department: 'Technical',
      date: '2024-01-14',
      lastUpdate: '2024-01-15',
      progress: 100,
      progressLogs: [
        {
          id: 'pl-3',
          timestamp: '2024-01-15 16:45',
          message: 'Password reset flow fixed and tested',
          author: 'Kiran Mehta',
          type: 'status_change'
        }
      ]
    },
    {
      id: 'T-086',
      title: 'Service quality complaint - customer support',
      customer: 'Sunita Jain',
      category: 'Service Quality',
      priority: 'medium',
      status: 'in-progress',
      assignedTo: 'Arun Nair',
      department: 'Customer Service',
      date: '2024-01-14',
      lastUpdate: '2024-01-15',
      progress: 40,
      progressLogs: [
        {
          id: 'pl-4',
          timestamp: '2024-01-15 11:30',
          message: 'Customer feedback reviewed, implementing process improvements',
          author: 'Arun Nair',
          type: 'update'
        }
      ]
    },
    {
      id: 'T-085',
      title: 'Billing discrepancy in monthly invoice',
      customer: 'Manoj Agarwal',
      category: 'Billing & Payment',
      priority: 'low',
      status: 'open',
      assignedTo: 'Unassigned',
      department: 'Finance',
      date: '2024-01-13',
      lastUpdate: '2024-01-13',
      progress: 10,
      progressLogs: []
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <Badge variant="destructive">Open</Badge>;
      case 'in-progress':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">In Progress</Badge>;
      case 'resolved':
        return <Badge className="bg-primary hover:bg-primary/90">Resolved</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Medium</Badge>;
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const filteredTickets = mockTickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    const matchesDepartment = departmentFilter === 'all' || ticket.department === departmentFilter;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesDepartment;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTickets(filteredTickets.map(ticket => ticket.id));
    } else {
      setSelectedTickets([]);
    }
  };

  const handleSelectTicket = (ticketId: string, checked: boolean) => {
    if (checked) {
      setSelectedTickets(prev => [...prev, ticketId]);
    } else {
      setSelectedTickets(prev => prev.filter(id => id !== ticketId));
    }
  };

  const handleBulkAction = (action: string) => {
    console.log(`Performing ${action} on tickets:`, selectedTickets);
    // In a real app, this would make API calls
    setSelectedTickets([]);
  };

  const handleLogProgress = (ticketId: string) => {
    setSelectedTicketForProgress(ticketId);
    setProgressDialogOpen(true);
  };

  const handleSubmitProgress = () => {
    if (selectedTicketForProgress && progressMessage.trim()) {
      // In a real app, this would make an API call to log progress
      console.log('Logging progress:', {
        ticketId: selectedTicketForProgress,
        message: progressMessage,
        type: progressType,
        timestamp: new Date().toISOString()
      });
      
      setProgressDialogOpen(false);
      setProgressMessage('');
      setSelectedTicketForProgress(null);
    }
  };

  return (
    <Layout 
      currentUser={currentUser}
      currentPage={currentPage}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Complaint Center</h1>
            <p className="text-muted-foreground">
              Manage and resolve customer complaints
            </p>
          </div>
          <div className="flex gap-2">
            {selectedTickets.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    Bulk Actions ({selectedTickets.length})
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleBulkAction('assign')}>
                    Assign to Staff
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('status-progress')}>
                    Change Status to In Progress
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('status-resolved')}>
                    Mark as Resolved
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleBulkAction('priority-high')}>
                    Set Priority to High
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button className="bg-primary hover:bg-primary/90">
              Export Data
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search tickets..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                  <SelectItem value="Operations">Operations</SelectItem>
                  <SelectItem value="Customer Service">Customer Service</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                More Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tickets Table */}
        <Card>
          <CardHeader>
            <CardTitle>Tickets ({filteredTickets.length})</CardTitle>
            <CardDescription>
              All customer complaints and their current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedTickets.length === filteredTickets.length && filteredTickets.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" className="h-auto p-0 font-medium">
                      Ticket ID
                      <ArrowUpDown className="w-4 h-4 ml-1" />
                    </Button>
                  </TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedTickets.includes(ticket.id)}
                        onCheckedChange={(checked) => handleSelectTicket(ticket.id, !!checked)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{ticket.id}</TableCell>
                    <TableCell>
                      <div className="max-w-xs">
                        <p className="font-medium truncate">{ticket.title}</p>
                        <p className="text-sm text-muted-foreground">{ticket.category}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                          <User className="w-3 h-3" />
                        </div>
                        {ticket.customer}
                      </div>
                    </TableCell>
                    <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                    <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                    <TableCell>
                      <span className={ticket.assignedTo === 'Unassigned' ? 'text-muted-foreground italic' : ''}>
                        {ticket.assignedTo}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{ticket.department}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{ticket.date}</p>
                        <p className="text-muted-foreground">Updated {ticket.lastUpdate}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>Assign Staff</DropdownMenuItem>
                          <DropdownMenuItem>Change Status</DropdownMenuItem>
                          <DropdownMenuItem>Set Priority</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleLogProgress(ticket.id)}>
                            Log Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem>Add Note</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Progress Logging Dialog */}
        <Dialog open={progressDialogOpen} onOpenChange={setProgressDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Log Progress</DialogTitle>
              <DialogDescription>
                Add a progress update for ticket {selectedTicketForProgress}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="progress-type">Update Type</Label>
                <Select value={progressType} onValueChange={(value: 'update' | 'status_change' | 'assignment') => setProgressType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="update">Progress Update</SelectItem>
                    <SelectItem value="status_change">Status Change</SelectItem>
                    <SelectItem value="assignment">Assignment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="progress-message">Progress Message</Label>
                <Textarea
                  id="progress-message"
                  placeholder="Describe the progress made..."
                  value={progressMessage}
                  onChange={(e) => setProgressMessage(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setProgressDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSubmitProgress}
                disabled={!progressMessage.trim()}
                className="bg-primary hover:bg-primary/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Log Progress
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}