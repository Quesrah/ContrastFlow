import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogFooter, DialogClose } from '@/components/ui/dialog';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, Trash2, Plus } from 'lucide-react';

const icons = ["zap", "target", "heart", "flame", "shield", "dumbbell"];
const colors = ["#3B82F6", "#10B981", "#8B5CF6", "#F59E0B", "#EC4899", "#78716C"];

export default function ProtocolForm({ protocol, stations, onSubmit, onCancel }) {
  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: protocol || {
      name: '',
      description: '',
      difficulty: 'beginner',
      icon: 'dumbbell',
      color: '#78716C',
      stations: [],
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'stations',
  });

  const onDragEnd = (result) => {
    if (!result.destination) return;
    move(result.source.index, result.destination.index);
  };

  const totalDuration = watch('stations').reduce((sum, s) => sum + (Number(s.duration) || 0), 0);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Protocol Name</Label>
          <Input id="name" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <Label htmlFor="difficulty">Difficulty</Label>
          <Controller
            name="difficulty"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Icon</Label>
          <Controller
            name="icon"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {icons.map(icon => <SelectItem key={icon} value={icon}>{icon}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div>
          <Label>Color</Label>
          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                    <div className="flex items-center gap-2">
                        <div style={{backgroundColor: field.value}} className="w-4 h-4 rounded-full"/>
                        <SelectValue/>
                    </div>
                </SelectTrigger>
                <SelectContent>
                  {colors.map(color => (
                    <SelectItem key={color} value={color}>
                      <div className="flex items-center gap-2">
                        <div style={{ backgroundColor: color }} className="w-4 h-4 rounded-sm" />
                        {color}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div>
        <Label>Stations</Label>
        <div className="space-y-2 p-2 border rounded-md bg-gray-50">
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="stations">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef}>
                  {fields.map((item, index) => (
                    <Draggable key={item.id} draggableId={item.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="flex items-center gap-2 p-2 bg-white rounded-md border mb-2"
                        >
                          <div {...provided.dragHandleProps} className="cursor-grab text-gray-400">
                            <GripVertical className="w-5 h-5" />
                          </div>
                          <Controller
                            name={`stations.${index}.station_id`}
                            control={control}
                            rules={{ required: true }}
                            render={({ field }) => (
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger className="flex-1"><SelectValue placeholder="Select station..." /></SelectTrigger>
                                <SelectContent>
                                  {stations.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          <Input
                            type="number"
                            placeholder="Duration (min)"
                            className="w-32"
                            {...register(`stations.${index}.duration`, { valueAsNumber: true, required: true, min: 1 })}
                          />
                          <Button variant="ghost" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => append({ station_id: '', duration: 15, order: fields.length })}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Station
          </Button>
        </div>
      </div>
      
      <div className="text-right font-semibold">
        Total Duration: {totalDuration} minutes
      </div>

      <DialogFooter className="pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{protocol?.id ? 'Save Changes' : 'Create Protocol'}</Button>
      </DialogFooter>
    </form>
  );
}