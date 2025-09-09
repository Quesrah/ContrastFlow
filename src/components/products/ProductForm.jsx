import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogFooter } from '@/components/ui/dialog';

export default function ProductForm({ product, onSubmit, onCancel }) {
  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: product || {
      name: '',
      type: 'daily_pass',
      price: 10,
      currency: 'usd',
      visits_included: 1,
      description: '',
      is_active: true,
      expiry_duration_value: null,
      expiry_duration_unit: 'month'
    },
  });

  const productType = watch('type');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Product Name</Label>
          <Input id="name" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <Label htmlFor="type">Product Type</Label>
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily_pass">Daily Pass</SelectItem>
                  <SelectItem value="multi_pass">Multi-Visit Pass</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">Price</Label>
          <Input id="price" type="number" step="0.01" {...register('price', { required: true, valueAsNumber: true })} />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Input id="currency" {...register('currency', { required: true })} />
        </div>
      </div>
      
      {productType === 'multi_pass' && (
        <div>
          <Label htmlFor="visits_included">Visits Included</Label>
          <Input id="visits_included" type="number" {...register('visits_included', { required: 'Required for multi-pass', valueAsNumber: true, min: 1 })} />
          {errors.visits_included && <p className="text-red-500 text-sm mt-1">{errors.visits_included.message}</p>}
        </div>
      )}

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="expiry_duration_value">Expires After (Optional)</Label>
          <Input id="expiry_duration_value" type="number" {...register('expiry_duration_value', { valueAsNumber: true })} placeholder="e.g., 3" />
        </div>
        <div>
          <Label htmlFor="expiry_duration_unit">Period</Label>
          <Controller
            name="expiry_duration_unit"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Days</SelectItem>
                  <SelectItem value="week">Weeks</SelectItem>
                  <SelectItem value="month">Months</SelectItem>
                  <SelectItem value="year">Years</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="is_active">Status</Label>
        <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <Select onValueChange={(val) => field.onChange(val === 'true')} value={String(field.value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Active</SelectItem>
                  <SelectItem value="false">Inactive</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
      </div>

      <DialogFooter className="pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{product?.id ? 'Save Changes' : 'Create Product'}</Button>
      </DialogFooter>
    </form>
  );
}