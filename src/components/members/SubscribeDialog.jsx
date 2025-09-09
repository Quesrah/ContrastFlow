import React, { useState, useEffect } from 'react';
import { MembershipPlan } from '@/api/entities';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { createSubscription } from '@/api/functions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Crown, CheckCircle } from 'lucide-react';

export default function SubscribeDialog({ member, isOpen, onClose }) {
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadPlans();
    }
  }, [isOpen]);

  const loadPlans = async () => {
    setIsLoading(true);
    const availablePlans = await MembershipPlan.filter({ is_active: true });
    setPlans(availablePlans);
    setIsLoading(false);
  };

  const handleSubscribe = async (planId) => {
    setIsRedirecting(true);
    try {
      const { data } = await createSubscription({
        membershipPlanId: planId,
        memberId: member.id,
        successUrl: `${window.location.origin}${window.location.pathname}?subscription=success`,
        cancelUrl: `${window.location.origin}${window.location.pathname}?subscription=cancelled`
      });
      window.location.href = data.checkout_url;
    } catch (error) {
      alert('Failed to initiate subscription checkout. Please try again.');
      setIsRedirecting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Subscribe {member.full_name}</DialogTitle>
          <DialogDescription>
            Select a membership plan. This will redirect to a Stripe checkout page to set up the recurring subscription.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[60vh] overflow-y-auto space-y-4">
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map(plan => (
                <Card key={plan.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleSubscribe(plan.id)}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Crown className="w-5 h-5 text-purple-600" />
                        {plan.name}
                      </span>
                      <div className="text-right">
                        <div className="text-2xl font-bold">${plan.price}</div>
                        <div className="text-sm text-gray-500 capitalize">/ {plan.duration_unit}</div>
                      </div>
                    </CardTitle>
                    <p className="text-sm text-gray-600">{plan.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {plan.features?.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4">
                      <Button 
                        className="w-full" 
                        disabled={isRedirecting}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSubscribe(plan.id);
                        }}
                      >
                        {isRedirecting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Subscribe to {plan.name}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">No active membership plans found.</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}