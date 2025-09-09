import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Trash2, Plus } from 'lucide-react';

export default function MembershipPlanForm({ plan, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(plan || {
    name: '',
    description: '',
    price: 0,
    currency: 'usd',
    duration_unit: 'month',
    duration_value: 1,
    features: [],
    is_active: true,
  });
  const [newFeature, setNewFeature] = useState('');

  useEffect(() => {
    if (plan) {
      setFormData(plan);
    }
  }, [plan]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      handleInputChange('features', [...(formData.features || []), newFeature.trim()]);
      setNewFeature('');
    }
  };

  const removeFeature = (indexToRemove) => {
    handleInputChange('features', formData.features.filter((_, index) => index !== indexToRemove));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
      <div>
        <Label htmlFor="name">Plan Name</Label>
        <Input id="name" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} required />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">Price</Label>
          <Input id="price" type="number" step="0.01" value={formData.price} onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)} required />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Input id="currency" value={formData.currency} onChange={(e) => handleInputChange('currency', e.target.value)} required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="duration_value">Duration Value</Label>
          <Input id="duration_value" type="number" value={formData.duration_value} onChange={(e) => handleInputChange('duration_value', parseInt(e.target.value) || 1)} required />
        </div>
        <div>
          <Label htmlFor="duration_unit">Duration Unit</Label>
          <Select value={formData.duration_unit} onValueChange={(value) => handleInputChange('duration_unit', value)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Day</SelectItem>
              <SelectItem value="week">Week</SelectItem>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <Label>Features</Label>
        <div className="space-y-2 p-2 border rounded-md bg-gray-50">
          {(formData.features || []).map((feature, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-white rounded-md border text-sm">
              <span>{feature}</span>
              <Button variant="ghost" size="icon" type="button" onClick={() => removeFeature(index)}>
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input
              placeholder="Add a new feature..."
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFeature(); } }}
            />
            <Button type="button" onClick={addFeature}><Plus className="w-4 h-4" /></Button>
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="is_active">Status</Label>
        <Select value={String(formData.is_active)} onValueChange={(value) => handleInputChange('is_active', value === 'true')}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Active</SelectItem>
            <SelectItem value="false">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DialogFooter className="pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{plan?.id ? 'Save Changes' : 'Create Plan'}</Button>
      </DialogFooter>
    </form>
  );
}