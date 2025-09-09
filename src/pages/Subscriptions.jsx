import React, { useState, useEffect } from "react";
import { Subscription, Member, MembershipPlan } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  CreditCard, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Search,
  MoreHorizontal,
  FileText
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [subData, memberData, planData] = await Promise.all([
      Subscription.list('-created_date'),
      Member.list(),
      MembershipPlan.list()
    ]);
    setSubscriptions(subData);
    setMembers(memberData);
    setPlans(planData);
    setIsLoading(false);
  };

  const membersMap = new Map(members.map(m => [m.id, m]));
  const plansMap = new Map(plans.map(p => [p.id, p]));

  const combinedSubscriptions = subscriptions.map(sub => ({
    ...sub,
    member: membersMap.get(sub.member_id),
    plan: plansMap.get(sub.membership_plan_id)
  }));

  const filteredSubscriptions = combinedSubscriptions.filter(sub => {
    const memberName = sub.member?.full_name?.toLowerCase() || '';
    const memberEmail = sub.member?.email?.toLowerCase() || '';
    const planName = sub.plan?.name?.toLowerCase() || '';
    const subStatus = sub.status?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();

    return memberName.includes(search) || memberEmail.includes(search) || planName.includes(search) || subStatus.includes(search);
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'lapsed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const activeSubscriptions = combinedSubscriptions.filter(s => s.status === 'active');
  const mrr = activeSubscriptions.reduce((total, sub) => total + (sub.plan?.price || 0), 0);
  const newThisMonth = combinedSubscriptions.filter(s => new Date(s.start_date) > new Date(new Date().setDate(1))).length;

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Subscriptions
          </h1>
          <p className="text-gray-600 mt-1">Manage all member subscriptions and their lifecycle.</p>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Active Subscriptions</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{activeSubscriptions.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Monthly Recurring Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">${mrr.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">New This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{newThisMonth}</div>
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions Table */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by member, plan, or status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscriptions.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell>
                      <div className="font-medium">{sub.member?.full_name || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{sub.member?.email || 'N/A'}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{sub.plan?.name || 'N/A'}</div>
                      <div className="text-sm text-gray-500">${sub.plan?.price || '0.00'} / {sub.plan?.duration_unit}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(sub.status)} border capitalize`}>
                        {sub.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div>Start: {sub.start_date ? new Date(sub.start_date).toLocaleDateString() : 'N/A'}</div>
                      <div className="text-gray-500">End: {sub.end_date ? new Date(sub.end_date).toLocaleDateString() : 'N/A'}</div>
                      <div className="text-gray-500">Next Bill: {sub.next_billing_date ? new Date(sub.next_billing_date).toLocaleDateString() : 'N/A'}</div>
                    </TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => alert('Viewing details coming soon!')}>
                              <FileText className="mr-2 h-4 w-4" /> View Details
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredSubscriptions.length === 0 && !isLoading && (
            <div className="text-center py-12 text-gray-500">
              <CreditCard className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p>{searchTerm ? 'No subscriptions match your search.' : 'No subscriptions found.'}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}