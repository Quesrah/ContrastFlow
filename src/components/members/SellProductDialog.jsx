import React, { useState, useEffect } from 'react';
import { Product } from '@/api/entities';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { createOneTimeCheckout } from '@/api/functions';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Ticket, Package, Box } from 'lucide-react';

const typeIcons = {
  daily_pass: Ticket,
  multi_pass: Package,
  service: Box
};

export default function SellProductDialog({ member, isOpen, onClose }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadProducts();
    }
  }, [isOpen]);

  const loadProducts = async () => {
    setIsLoading(true);
    const availableProducts = await Product.filter({ is_active: true });
    setProducts(availableProducts);
    setIsLoading(false);
  };

  const handlePurchase = async (productId) => {
    setIsRedirecting(true);
    try {
      const { data } = await createOneTimeCheckout({
        productId,
        memberId: member.id,
        successUrl: `${window.location.origin}${window.location.pathname}?checkout=success`,
        cancelUrl: `${window.location.origin}${window.location.pathname}?checkout=cancelled`
      });
      window.location.href = data.checkout_url;
    } catch (error) {
      alert('Failed to initiate checkout. Please try again.');
      setIsRedirecting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Sell Product to {member.full_name}</DialogTitle>
          <DialogDescription>
            Select a product to sell. This will redirect to a Stripe checkout page to complete the payment.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[60vh] overflow-y-auto space-y-3">
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : products.length > 0 ? (
            products.map(product => {
              const TypeIcon = typeIcons[product.type] || Box;
              return (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold flex items-center gap-2"><TypeIcon className="w-4 h-4" />{product.name}</h4>
                      <p className="text-sm text-gray-500">{product.description}</p>
                      <p className="text-sm font-bold mt-1">${product.price}</p>
                    </div>
                    <Button onClick={() => handlePurchase(product.id)} disabled={isRedirecting}>
                      {isRedirecting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sell"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <p className="text-center text-gray-500">No active products found.</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}