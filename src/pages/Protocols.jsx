import React, { useState, useEffect } from "react";
import { Protocol, Station } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ClipboardList, 
  Plus, 
  Clock,
  MoreHorizontal,
  Pencil,
  Trash2,
  Zap,
  Target,
  Heart,
  Flame,
  Shield,
  Dumbbell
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
import ProtocolForm from "../components/protocols/ProtocolForm";

const iconMap = {
  zap: Zap,
  target: Target,
  heart: Heart,
  flame: Flame,
  shield: Shield,
  dumbbell: Dumbbell,
};

export default function Protocols() {
  const [protocols, setProtocols] = useState([]);
  const [stations, setStations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingProtocol, setEditingProtocol] = useState(null);
  const [protocolToDelete, setProtocolToDelete] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [protocolsData, stationsData] = await Promise.all([
      Protocol.list('-created_date'),
      Station.list()
    ]);
    setProtocols(protocolsData);
    setStations(stationsData);
    setIsLoading(false);
  };

  const handleFormSubmit = async (formData) => {
    try {
      const dataToSave = {
        ...formData,
        total_duration: formData.stations.reduce((sum, s) => sum + (s.duration || 0), 0)
      };

      if (formData.id) {
        await Protocol.update(formData.id, dataToSave);
      } else {
        await Protocol.create(dataToSave);
      }
      setShowFormDialog(false);
      setEditingProtocol(null);
      loadData();
    } catch (error) {
      alert(`Error saving protocol: ${error.message}. You may not have the required permissions.`);
    }
  };
  
  const openAddDialog = () => {
    setEditingProtocol(null);
    setShowFormDialog(true);
  };

  const openEditDialog = (protocol) => {
    setEditingProtocol(protocol);
    setShowFormDialog(true);
  };

  const handleDeleteProtocol = async () => {
    if (!protocolToDelete) return;
    try {
      await Protocol.delete(protocolToDelete.id);
      setProtocolToDelete(null);
      loadData();
    } catch (error)
    {
      alert(`Error deleting protocol: ${error.message}. You may not have the required permissions.`);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Workout Protocols
          </h1>
          <p className="text-gray-600 mt-1">Manage pre-set workout routines for members</p>
        </div>
        <Button onClick={openAddDialog} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Create Protocol
        </Button>
      </div>

      {/* Protocol Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {protocols.map((protocol) => {
          const IconComponent = iconMap[protocol.icon] || Dumbbell;
          return (
            <Card key={protocol.id} className="bg-white/80 backdrop-blur-sm flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-3">
                      <div style={{ backgroundColor: protocol.color }} className="w-8 h-8 rounded-lg flex items-center justify-center">
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                      {protocol.name}
                    </CardTitle>
                    <Badge variant="outline" className="mt-2 capitalize">{protocol.difficulty}</Badge>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(protocol)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setProtocolToDelete(protocol)} className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col">
                <p className="text-gray-600 text-sm mb-4 flex-grow">{protocol.description}</p>
                <div className="space-y-1 text-sm border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3"/> Total Time</span>
                    <span className="font-medium">{protocol.total_duration} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 flex items-center gap-1"><Dumbbell className="w-3 h-3"/> Stations</span>
                    <span className="font-medium">{protocol.stations?.length || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {protocols.length === 0 && !isLoading && (
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardContent className="text-center py-16">
            <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Protocols Yet</h3>
            <p className="text-gray-500">Create your first workout protocol to get started.</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProtocol?.id ? 'Edit Protocol' : 'Create New Protocol'}</DialogTitle>
          </DialogHeader>
          <ProtocolForm
            protocol={editingProtocol}
            stations={stations}
            onSubmit={handleFormSubmit}
            onCancel={() => setShowFormDialog(false)}
          />
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={!!protocolToDelete} onOpenChange={() => setProtocolToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the protocol "{protocolToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProtocol}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}