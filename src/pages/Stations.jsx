
import React, { useState, useEffect } from "react";
import { Station } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Dumbbell, 
  Plus, 
  Search,
  Clock,
  Users,
  Settings,
  CheckCircle,
  XCircle,
  MoreHorizontal, // New import for dropdown actions
  Pencil,         // New import for edit icon
  Trash2,          // New import for delete icon
  Monitor // New import for station display icon
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger, // Still needed if you want a trigger, but handled differently now
  DialogFooter,  // New import for form dialog footer
  DialogClose    // New import for closing dialog from within form
} from "@/components/ui/dialog";
import {
  AlertDialog,          // New import for delete confirmation
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,         // New imports for table row actions
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

// Reusable Station Form Component
function StationForm({ station, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(station || {
    name: '',
    category: 'cardio',
    capacity: 1,
    average_duration: 30,
    description: '',
    is_active: true
  });

  useEffect(() => {
    // Reset form data when the 'station' prop changes (e.g., when switching from edit to add, or editing a different station)
    setFormData(station || {
      name: '',
      category: 'cardio',
      capacity: 1,
      average_duration: 30,
      description: '',
      is_active: true
    });
  }, [station]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Station Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="e.g., Treadmill 1"
          required
        />
      </div>

      <div>
        <Label htmlFor="category">Category</Label>
        <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cardio">Cardio</SelectItem>
            <SelectItem value="strength">Strength</SelectItem>
            <SelectItem value="functional">Functional</SelectItem>
            <SelectItem value="class_room">Class Room</SelectItem>
            <SelectItem value="recovery">Recovery</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="capacity">Capacity</Label>
          <Input
            id="capacity"
            type="number"
            min="1"
            value={formData.capacity}
            onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))} // Use || 1 to handle empty input gracefully
            required
          />
        </div>
        <div>
          <Label htmlFor="average_duration">Avg Duration (min)</Label>
          <Input
            id="average_duration"
            type="number"
            min="5"
            value={formData.average_duration}
            onChange={(e) => setFormData(prev => ({ ...prev, average_duration: parseInt(e.target.value) || 5 }))} // Use || 5
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Brief description of the station..."
        />
      </div>
       <div>
        <Label htmlFor="status">Status</Label>
        <Select value={String(formData.is_active)} onValueChange={(value) => setFormData(prev => ({ ...prev, is_active: value === 'true' }))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Active</SelectItem>
            <SelectItem value="false">Inactive / Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DialogFooter className="pt-4">
        <DialogClose asChild>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </DialogClose>
        <Button type="submit">{station?.id ? 'Save Changes' : 'Add Station'}</Button>
      </DialogFooter>
    </form>
  );
}

export default function Stations() {
  const [stations, setStations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false); // Controls visibility of the add/edit dialog
  const [editingStation, setEditingStation] = useState(null); // Holds the station object being edited, null for adding
  const [stationToDelete, setStationToDelete] = useState(null); // Holds the station object targeted for deletion

  useEffect(() => {
    loadStations();
  }, []);

  const loadStations = async () => {
    setIsLoading(true);
    const data = await Station.list('-created_date');
    setStations(data);
    setIsLoading(false);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (formData.id) {
        // If formData has an ID, it's an update operation
        await Station.update(formData.id, formData);
      } else {
        // Otherwise, it's a create operation
        await Station.create(formData);
      }
      setShowFormDialog(false); // Close the dialog on success
      setEditingStation(null); // Clear editing state
      loadStations(); // Reload stations to reflect changes
    } catch (error) {
      alert(`Error saving station: ${error.message}. You may not have the required permissions.`);
    }
  };

  const openAddDialog = () => {
    setEditingStation(null); // Ensure no station is set for editing
    setShowFormDialog(true);
  };

  const openEditDialog = (station) => {
    setEditingStation(station); // Set the station to be edited
    setShowFormDialog(true);
  };

  const handleDeleteStation = async () => {
    if (!stationToDelete) return;
    try {
      await Station.delete(stationToDelete.id);
      setStationToDelete(null); // Clear the station to delete state
      loadStations(); // Reload stations to reflect deletion
    } catch (error) {
      alert(`Error deleting station: ${error.message}. You may not have the required permissions.`);
    }
  };

  const openStationDisplay = (stationId) => {
    const displayUrl = `${window.location.origin}${window.location.pathname.replace('/Stations', '/StationDisplay')}?stationId=${stationId}`;
    window.open(displayUrl, '_blank');
  };

  const filteredStations = stations.filter(station => 
    station.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    station.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categoryColors = {
    cardio: "bg-red-100 text-red-800 border-red-200",
    strength: "bg-blue-100 text-blue-800 border-blue-200",
    functional: "bg-green-100 text-green-800 border-green-200",
    class_room: "bg-purple-100 text-purple-800 border-purple-200",
    recovery: "bg-orange-100 text-orange-800 border-orange-200"
  };

  const categoryStats = {
    cardio: stations.filter(s => s.category === 'cardio').length,
    strength: stations.filter(s => s.category === 'strength').length,
    functional: stations.filter(s => s.category === 'functional').length,
    class_room: stations.filter(s => s.category === 'class_room').length,
    recovery: stations.filter(s => s.category === 'recovery').length,
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Stations & Equipment
          </h1>
          <p className="text-gray-600 mt-1">Manage your gym stations and equipment capacity</p>
        </div>
        
        {/* Changed from DialogTrigger to a simple Button that calls openAddDialog */}
        <Button onClick={openAddDialog} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Station
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total</CardTitle>
            <Dumbbell className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{stations.length}</div>
          </CardContent>
        </Card>

        {Object.entries(categoryStats).map(([category, count]) => (
          <Card key={category} className="bg-white/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-gray-600 capitalize">
                {category.replace('_', ' ')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">{count}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Table */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search stations by name or category..."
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
                  <TableHead>Station Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Avg Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead> {/* New Actions column */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStations.map((station) => (
                  <TableRow key={station.id}>
                    <TableCell>
                      <div className="font-medium">{station.name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${categoryColors[station.category]} border capitalize`}>
                        {station.category.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">{station.capacity}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span>{station.average_duration}min</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {station.is_active ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-green-600 font-medium">Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span className="text-red-600 font-medium">Inactive</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <p className="text-sm text-gray-600 truncate">
                        {station.description || '-'}
                      </p>
                    </TableCell>
                    <TableCell className="text-right">
                      {/* Dropdown Menu for Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openStationDisplay(station.id)}>
                            <Monitor className="mr-2 h-4 w-4" />
                            <span>Open Display</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEditDialog(station)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            <span>Edit</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setStationToDelete(station)} className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            <span>Delete</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredStations.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Dumbbell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                {searchTerm ? 'No stations found' : 'No stations configured'}
              </h3>
              <p className="text-gray-500">
                {searchTerm ? 'Try adjusting your search terms' : 'Add your first station to get started'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Unified Add/Edit Station Dialog */}
      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStation?.id ? 'Edit Station' : 'Add New Station'}</DialogTitle>
          </DialogHeader>
          <StationForm 
            station={editingStation} 
            onSubmit={handleFormSubmit} 
            onCancel={() => setShowFormDialog(false)} // Pass a function to handle cancellation
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog open={!!stationToDelete} onOpenChange={() => setStationToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the station
              "{stationToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteStation}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
