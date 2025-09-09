
import React, { useState, useEffect } from "react";
import { Member } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Users, 
  Plus, 
  Search,
  Mail,
  Phone,
  UserCheck,
  UserX,
  Crown,
  MoreHorizontal,
  Pencil,
  Trash2,
  DollarSign,
  CreditCard // New import for subscription icon
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  // DialogTrigger, // DialogTrigger is no longer needed directly on the add button
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// Label and Select components are not directly used in Members.tsx after MemberForm extraction
// import { Label } from "@/components/ui/label"; 
// import { Select, SelectContent, SelectItem, SelectValue, SelectTrigger } from "@/components/ui/select";

import MemberForm from "../components/members/MemberForm"; // New import for the form
import SellProductDialog from "../components/members/SellProductDialog"; // Existing import
import SubscribeDialog from "../components/members/SubscribeDialog"; // New import

export default function Members() {
  const [members, setMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false); // Replaces showAddDialog
  const [editingMember, setEditingMember] = useState(null); // State for member being edited
  const [memberToDelete, setMemberToDelete] = useState(null); // State for member to confirm deletion
  const [memberToSellTo, setMemberToSellTo] = useState(null); // New state for selling
  const [memberToSubscribe, setMemberToSubscribe] = useState(null); // New state for subscription

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    setIsLoading(true);
    const data = await Member.list('-created_date');
    setMembers(data);
    setIsLoading(false);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (formData.id) {
        // Update existing member
        await Member.update(formData.id, formData);
      } else {
        // Create new member
        await Member.create(formData);
      }
      setShowFormDialog(false);
      setEditingMember(null); // Clear editing state
      loadMembers(); // Reload members to reflect changes
    } catch (error) {
      alert('Error saving member. Please try again.');
      console.error("Error saving member:", error);
    }
  };

  const openAddDialog = () => {
    setEditingMember(null); // Clear any previous editing state
    setShowFormDialog(true);
  };

  const openEditDialog = (member) => {
    setEditingMember(member); // Set the member to be edited
    setShowFormDialog(true);
  };

  const handleDeleteMember = async () => {
    if (!memberToDelete) return; // Should not happen if dialog is open
    try {
      await Member.delete(memberToDelete.id);
      setMemberToDelete(null); // Close the delete confirmation dialog
      loadMembers(); // Reload members after deletion
    } catch (error) {
      alert(`Error deleting member: ${error.message || error}. You may not have the required permissions.`);
      console.error("Error deleting member:", error);
    }
  };

  const filteredMembers = members.filter(member => 
    member.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.member_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const membershipColors = {
    basic: "bg-gray-100 text-gray-800 border-gray-200",
    premium: "bg-blue-100 text-blue-800 border-blue-200",
    vip: "bg-purple-100 text-purple-800 border-purple-200"
  };

  const statusColors = {
    active: "bg-green-100 text-green-800 border-green-200",
    inactive: "bg-gray-100 text-gray-800 border-gray-200",
    suspended: "bg-red-100 text-red-800 border-red-200"
  };

  const membershipIcons = {
    basic: UserCheck,
    premium: Crown,
    vip: Crown
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Members
          </h1>
          <p className="text-gray-600 mt-1">Manage your gym members and their access</p>
        </div>
        
        <Button onClick={openAddDialog} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total Members</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{members.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Active Members</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {members.filter(m => m.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Premium Members</CardTitle>
            <Crown className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">
              {members.filter(m => m.membership_type === 'premium' || m.membership_type === 'vip').length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700">Inactive</CardTitle>
            <UserX className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900">
              {members.filter(m => m.status !== 'active').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search members by name, ID, or email..."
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
                  <TableHead>Contact</TableHead>
                  <TableHead>Membership</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Member Since</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => {
                  const MembershipIcon = membershipIcons[member.membership_type];
                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{member.full_name}</div>
                          <div className="text-sm text-gray-500">{member.member_id}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-3 h-3 text-gray-400" />
                            <span>{member.email}</span>
                          </div>
                          {member.phone && (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Phone className="w-3 h-3 text-gray-400" />
                              <span>{member.phone}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${membershipColors[member.membership_type]} border capitalize flex items-center gap-1 w-fit`}>
                          <MembershipIcon className="w-3 h-3" />
                          {member.membership_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${statusColors[member.status]} border capitalize`}>
                          {member.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(member.created_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(member)}>
                              <Pencil className="mr-2 h-4 w-4" /> Edit Member
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setMemberToSubscribe(member)}>
                              <CreditCard className="mr-2 h-4 w-4" /> Add Subscription
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setMemberToSellTo(member)}>
                              <DollarSign className="mr-2 h-4 w-4" /> Sell Product
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setMemberToDelete(member)} className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" /> Delete Member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {filteredMembers.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {searchTerm ? 'No members found' : 'No members yet'}
              </h3>
              <p className="text-gray-500">
                {searchTerm ? 'Try adjusting your search terms' : 'Add your first member to get started'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Member Form Dialog (Add/Edit) */}
      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingMember ? 'Edit Member' : 'Add New Member'}</DialogTitle>
          </DialogHeader>
          <MemberForm
            member={editingMember}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowFormDialog(false);
              setEditingMember(null); // Also clear editing member on cancel
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!memberToDelete} onOpenChange={() => setMemberToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the member
              <span className="font-semibold"> {memberToDelete?.full_name}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMember}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Sell Product Dialog */}
      <SellProductDialog
        member={memberToSellTo}
        isOpen={!!memberToSellTo}
        onClose={() => setMemberToSellTo(null)}
      />

      {/* Subscribe Dialog */}
      <SubscribeDialog
        member={memberToSubscribe}
        isOpen={!!memberToSubscribe}
        onClose={() => setMemberToSubscribe(null)}
      />
    </div>
  );
}
