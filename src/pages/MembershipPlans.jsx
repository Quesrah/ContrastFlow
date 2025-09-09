import React, { useState, useEffect } from "react";
import { MembershipPlan } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Tags, 
  Plus, 
  MoreHorizontal,
  Pencil,
  Trash2,
  CheckCircle,
  DollarSign,
  Calendar,
  Sparkles
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import MembershipPlanForm from "../components/membership/MembershipPlanForm";

export default function MembershipPlans() {
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [planToDelete, setPlanToDelete] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const data = await MembershipPlan.list('-created_date');
    setPlans(data);
    setIsLoading(false);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (formData.id) {
        await MembershipPlan.update(formData.id, formData);
      } else {
        await MembershipPlan.create(formData);
      }
      setShowFormDialog(false);
      setEditingPlan(null);
      loadData();
    } catch (error) {
      alert(`Error saving plan: ${error.message}. You may not have the required permissions.`);
    }
  };
  
  const openAddDialog = () => {
    setEditingPlan(null);
    setShowFormDialog(true);
  };

  const openEditDialog = (plan) => {
    setEditingPlan(plan);
    setShowFormDialog(true);
  };

  const handleDeletePlan = async () => {
    if (!planToDelete) return;
    try {
      await MembershipPlan.delete(planToDelete.id);
      setPlanToDelete(null);
      loadData();
    } catch (error) {
      alert(`Error deleting plan: ${error.message}. You may not have the required permissions.`);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Membership Plans
          </h1>
          <p className="text-gray-600 mt-1">Create and manage your gym's membership offerings</p>
        </div>
        <Button onClick={openAddDialog} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Create Plan
        </Button>
      </div>

      {/* Plan Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className={`bg-white/80 backdrop-blur-sm flex flex-col shadow-lg border-2 ${plan.is_active ? 'border-green-200' : 'border-gray-200 opacity-70'}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle>{plan.name}</CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEditDialog(plan)}>
                      <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPlanToDelete(plan)} className="text-red-600">
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-sm text-gray-500">{plan.description}</p>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">${plan.price}</span>
                <span className="text-gray-500 capitalize">/ {plan.duration_unit}</span>
              </div>
              <div className="space-y-2">
                {plan.features?.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Badge variant={plan.is_active ? "default" : "secondary"} className={plan.is_active ? "bg-green-100 text-green-800" : ""}>
                {plan.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </CardFooter>
          </Card>
        ))}
      </div>

      {plans.length === 0 && !isLoading && (
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardContent className="text-center py-16">
            <Tags className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Membership Plans Yet</h3>
            <p className="text-gray-500">Create your first membership plan to get started.</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingPlan?.id ? 'Edit Membership Plan' : 'Create New Plan'}</DialogTitle>
          </DialogHeader>
          <MembershipPlanForm
            plan={editingPlan}
            onSubmit={handleFormSubmit}
            onCancel={() => setShowFormDialog(false)}
          />
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!planToDelete} onOpenChange={() => setPlanToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the membership plan "{planToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePlan}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}