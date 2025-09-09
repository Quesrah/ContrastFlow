import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Loader2 } from 'lucide-react';
import { createSubscription } from '@/api/functions';

export default function SubscriptionCheckout({ plan, member, onClose }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const { data } = await createSubscription({
        membershipPlanId: plan.id,
        memberId: member.id,
        successUrl: `${window.location.origin}${window.location.pathname}?checkout=success`,
        cancelUrl: `${window.location.origin}${window.location.pathname}?checkout=cancelled`
      });

      // Redirect to Stripe Checkout
      window.location.href = data.checkout_url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout process. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">Subscribe to {plan.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className="text-3xl font-bold">${plan.price}</div>
          <div className="text-gray-500">
            per {plan.duration_value} {plan.duration_unit}{plan.duration_value > 1 ? 's' : ''}
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-semibold">What's included:</h4>
          {plan.features?.map((feature, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-4">
          <div className="text-sm text-gray-600 mb-4">
            <strong>Member:</strong> {member.full_name} ({member.email})
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleCheckout} 
            disabled={isLoading}
            className="flex-1"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Subscribe Now'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}