
import React, { useState, useRef } from "react";
import { 
  Member, 
  Station, 
  Protocol, 
  Visit, 
  Subscription, 
  MemberPass 
} from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  QrCode, 
  UserCheck, 
  Play, 
  Clock, 
  Plus, 
  Minus,
  ArrowRight,
  CheckCircle,
  Zap,
  Target,
  Heart,
  Flame,
  Shield,
  Dumbbell,
  AlertTriangle, 
  XCircle,
  GripVertical,
  Copy 
} from "lucide-react";
import { format, add } from "date-fns"; 
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const iconMap = {
  zap: Zap,
  target: Target,
  heart: Heart,
  flame: Flame,
  shield: Shield,
  dumbbell: Dumbbell,
};

export default function Kiosk() {
  const [step, setStep] = useState('scan'); 
  const [memberId, setMemberId] = useState('');
  const [member, setMember] = useState(null);
  const [selectedProtocol, setSelectedProtocol] = useState(null);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [protocols, setProtocols] = useState([]);
  const [stations, setStations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [accessDeniedReason, setAccessDeniedReason] = useState(null); 
  const inputRef = useRef(null);

  React.useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [protocolsData, stationsData] = await Promise.all([
      Protocol.list(),
      Station.list()
    ]);
    setProtocols(protocolsData);
    setStations(stationsData);
  };

  const handleScanIn = async () => {
    if (!memberId.trim()) return;
    
    setIsLoading(true);
    try {
      const members = await Member.filter({ member_id: memberId.trim() });
      if (members.length > 0) {
        const currentMember = members[0];
        setMember(currentMember);
        
        const accessResult = await validateMemberAccess(currentMember);

        if (accessResult.granted) {
          setStep('select');
        } else {
          setAccessDeniedReason(accessResult.reason);
          setStep('access_denied');
           setTimeout(() => {
            resetKioskState();
          }, 7000);
        }

      } else {
        alert('Member not found. Please check your member ID.');
      }
    } catch (error) {
      alert('Error finding member. Please try again.');
    }
    setIsLoading(false);
  };
  
  const validateMemberAccess = async (member) => {
    console.log('Validating access for member:', member.id, member.status, member.membership_type);
    
    // 1. Check for active subscription
    try {
      const subscriptions = await Subscription.filter({
        member_id: member.id,
        status: 'active',
      });
      console.log('Found subscriptions:', subscriptions);
      
      const activeSub = subscriptions.find(s => new Date(s.end_date) > new Date());
      if (activeSub) {
        console.log('Active subscription found:', activeSub.id);
        return { granted: true, reason: 'Active Subscription' };
      }
    } catch (error) {
      console.error('Error checking subscriptions:', error);
    }

    // 2. Check for active MemberPass
    try {
      const passes = await MemberPass.filter({
        member_id: member.id,
        status: 'active'
      });
      console.log('Found passes:', passes);

      const validPass = passes.find(p => {
        const hasVisits = p.visits_remaining > 0;
        const notExpired = !p.expiry_date || new Date(p.expiry_date) > new Date();
        console.log('Pass check:', { hasVisits, notExpired, visits: p.visits_remaining });
        return hasVisits && notExpired;
      });

      if (validPass) {
        console.log('Valid pass found, using it:', validPass.id);
        // Use the pass
        await MemberPass.update(validPass.id, { 
          visits_remaining: validPass.visits_remaining - 1,
          status: validPass.visits_remaining - 1 <= 0 ? 'used_up' : 'active'
        });
        return { granted: true, reason: `Member Pass Used (${validPass.visits_remaining - 1} remaining)` };
      }
    } catch (error) {
      console.error('Error checking member passes:', error);
    }
    
    // 3. Fallback: Check member's basic status field
    if (member.status === 'active') {
      console.log('Member has active status, allowing access');
      return { granted: true, reason: `${member.membership_type || 'Basic'} Membership Access` };
    }
    
    // 4. No access found
    console.log('No valid access method found for member');
    const reason = member.status === 'suspended' ? 'Membership suspended. Please contact front desk.' :
                  member.status === 'inactive' ? 'Membership inactive. Please renew your membership.' :
                  'No active membership found. Please contact front desk.';
    
    return { granted: false, reason };
  };
  
  const resetKioskState = () => {
    setStep('scan');
    setMemberId('');
    setMember(null);
    setSelectedProtocol(null);
    setSelectedActivities([]);
    setAccessDeniedReason(null);
    inputRef.current?.focus();
  }

  const selectProtocol = (protocol) => {
    // When a protocol is selected, populate the activity list for review and reordering
    const protocolActivities = protocol.stations
      .sort((a, b) => a.order - b.order) // Ensure stations are initially sorted by the protocol's intended order
      .map((station, index) => {
        const stationDetails = stations.find(s => s.id === station.station_id);
        return {
          id: `${station.station_id}-${Date.now()}-${index}`, // Unique ID for drag-drop
          station_id: station.station_id,
          duration: station.duration,
          station_name: stationDetails?.name || 'Unknown Station',
        };
      });

    setSelectedActivities(protocolActivities);
    setSelectedProtocol(protocol); // Keep track of the base protocol
    setStep('review');
  };

  const toggleActivity = (station) => {
    const exists = selectedActivities.find(a => a.station_id === station.id);
    if (exists) {
      setSelectedActivities(prev => prev.filter(a => a.station_id !== station.id));
    } else {
      setSelectedActivities(prev => [...prev, {
        id: `${station.id}-${Date.now()}`, // Unique ID
        station_id: station.id,
        duration: station.average_duration,
        station_name: station.name
      }]);
    }
  };

  const updateActivityDuration = (activityId, duration) => {
    setSelectedActivities(prev => prev.map(activity =>
      activity.id === activityId
        ? { ...activity, duration: Math.max(5, duration) }
        : activity
    ));
  };

  const duplicateActivity = (activityToDuplicate) => {
    const newActivity = {
      ...activityToDuplicate,
      id: `${activityToDuplicate.station_id}-${Date.now()}-${Math.random().toString(36).substring(7)}` // New unique ID for the duplicate
    };
    setSelectedActivities(prev => [...prev, newActivity]);
  };

  const removeActivity = (activityId) => {
    setSelectedActivities(prev => prev.filter(activity => activity.id !== activityId));
  };

  const getTotalDuration = () => {
    return selectedActivities.reduce((total, activity) => total + activity.duration, 0);
  };

  const handleStartWorkout = async () => {
    setIsLoading(true);
    try {
      const visitData = {
        member_id: member.member_id,
        check_in_time: new Date().toISOString(),
        estimated_duration: getTotalDuration(),
        status: 'active'
      };

      if (selectedProtocol) {
        visitData.selected_protocol = selectedProtocol.id;
      }

      // Save the activities in their current (potentially reordered and duplicated) sequence
      visitData.selected_activities = selectedActivities.map((activity, index) => ({
        station_id: activity.station_id, // Use the actual station_id for the backend
        duration: activity.duration,
        status: 'pending',
        order: index // Save the order
      }));

      await Visit.create(visitData);
      setStep('complete');
      
      // Reset after 5 seconds
      setTimeout(() => {
        resetKioskState();
      }, 5000);
      
    } catch (error) {
      alert('Error starting workout. Please try again.');
    }
    setIsLoading(false);
  };

  const onDragEnd = (result) => {
    if (!result.destination) {
      return;
    }
    const items = Array.from(selectedActivities);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setSelectedActivities(items);
  };

  if (step === 'scan') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6 flex items-center justify-center">
        <Card className="w-full max-w-md mx-auto shadow-2xl bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <QrCode className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Welcome to FitFlow
            </CardTitle>
            <p className="text-gray-600 text-lg">Scan your member ID to begin</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Enter or scan Member ID"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleScanIn()}
              className="text-lg h-14 text-center font-mono tracking-wider"
              autoFocus
            />
            <Button 
              onClick={handleScanIn}
              disabled={!memberId.trim() || isLoading}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2" />
              ) : (
                <UserCheck className="w-6 h-6 mr-2" />
              )}
              Check In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-6xl mx-auto">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl mb-8">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Welcome, {member?.full_name}!</CardTitle>
                  <p className="text-gray-600">What's your plan for today?</p>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="space-y-8">
            {/* Pre-set Protocols */}
            <div>
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Choose a Protocol</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {protocols.map((protocol) => {
                  const IconComponent = iconMap[protocol.icon] || Dumbbell;
                  return (
                    <Card 
                      key={protocol.id} 
                      className="cursor-pointer hover:scale-105 transition-transform duration-200 shadow-lg hover:shadow-xl bg-white"
                      onClick={() => selectProtocol(protocol)}
                    >
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div style={{ backgroundColor: protocol.color }} className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg`}>
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <Badge variant="outline" className="capitalize">
                            {protocol.difficulty}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl mt-3">{protocol.name}</CardTitle>
                        <p className="text-gray-600 text-sm">{protocol.description}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-600">{protocol.total_duration} minutes</span>
                          </div>
                          <ArrowRight className="w-5 h-5 text-gray-400" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* A la carte selection */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Or Build Your Own</h2>
                <Button
                  onClick={() => {
                    setSelectedProtocol(null); // Clear selected protocol if building custom
                    setStep('review');
                  }}
                  disabled={selectedActivities.length === 0}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                >
                  Review Selection ({selectedActivities.length})
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stations.map((station) => {
                  const selected = selectedActivities.find(a => a.station_id === station.id);
                  const categoryColors = {
                    cardio: "bg-red-100 text-red-800 border-red-200",
                    strength: "bg-blue-100 text-blue-800 border-blue-200", 
                    functional: "bg-green-100 text-green-800 border-green-200",
                    class_room: "bg-purple-100 text-purple-800 border-purple-200",
                    recovery: "bg-orange-100 text-orange-800 border-orange-200"
                  };

                  return (
                    <Card 
                      key={station.id}
                      className={`cursor-pointer transition-all duration-200 ${
                        selected 
                          ? 'ring-2 ring-green-500 bg-green-50' 
                          : 'hover:shadow-md bg-white'
                      }`}
                      onClick={() => toggleActivity(station)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{station.name}</h3>
                          {selected ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Plus className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={categoryColors[station.category]}>
                            {station.category}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {station.average_duration}min avg
                          </span>
                        </div>
                        {station.description && (
                          <p className="text-sm text-gray-500">{station.description}</p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'review') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-3">
                <Clock className="w-6 h-6 text-blue-600" />
                Review & Customize Your Workout
              </CardTitle>
              {selectedProtocol ? (
                <p className="text-gray-600">You've selected the "{selectedProtocol.name}" protocol. Drag to reorder, duplicate for circuits, or adjust durations.</p>
              ) : (
                <p className="text-gray-600">Confirm your custom workout. Drag to reorder, duplicate for circuits, or adjust durations.</p>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="activities">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                      {selectedActivities.map((activity, index) => {
                        const station = stations.find(s => s.id === activity.station_id);
                        return (
                          <Draggable key={activity.id} draggableId={activity.id} index={index}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors"
                              >
                                <div {...provided.dragHandleProps} className="cursor-grab text-gray-400 hover:text-gray-600">
                                  <GripVertical className="w-5 h-5" />
                                </div>
                                <div className="flex-grow">
                                  <h4 className="font-medium">{activity.station_name}</h4>
                                  <p className="text-sm text-gray-600 capitalize">{station?.category}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => updateActivityDuration(activity.id, activity.duration - 5)}
                                    className="h-8 w-8"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </Button>
                                  <span className="w-16 text-center font-medium text-sm">
                                    {activity.duration}min
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => updateActivityDuration(activity.id, activity.duration + 5)}
                                    className="h-8 w-8"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => duplicateActivity(activity)}
                                    className="h-8 w-8 text-blue-600 hover:text-blue-700"
                                    title="Duplicate station"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </Button>
                                  {/* Only show remove button if there's more than one activity */}
                                  {selectedActivities.length > 1 && (
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      onClick={() => removeActivity(activity.id)}
                                      className="h-8 w-8 text-red-600 hover:text-red-700"
                                      title="Remove station"
                                    >
                                      <Minus className="w-4 h-4" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>

              <div className="border-t pt-6">
                <div className="flex items-center justify-between text-lg font-semibold mb-6">
                  <span>Total Estimated Time:</span>
                  <span className="text-blue-600">{getTotalDuration()} minutes</span>
                </div>
                
                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    onClick={() => resetKioskState()} // Revert to initial state to pick new protocol or custom activities
                    className="flex-1"
                  >
                    Start Over
                  </Button>
                  <Button
                    onClick={handleStartWorkout}
                    disabled={isLoading || selectedActivities.length === 0}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-lg h-12"
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2" />
                    ) : (
                      <Play className="w-6 h-6 mr-2" />
                    )}
                    Start Workout
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6 flex items-center justify-center">
        <Card className="w-full max-w-md mx-auto shadow-2xl bg-white/90 backdrop-blur-sm text-center">
          <CardHeader className="pb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-green-600 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              All Set!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg text-gray-600">
              Welcome to the gym, <strong>{member?.full_name}</strong>!
            </p>
            <p className="text-gray-500">
              Your {getTotalDuration()}-minute workout has been logged.
            </p>
            <p className="text-sm text-gray-400">
              Checked in at {format(new Date(), 'HH:mm')}
            </p>
            <div className="mt-6 text-sm text-gray-500">
              Returning to main screen in a few seconds...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'access_denied') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6 flex items-center justify-center">
        <Card className="w-full max-w-md mx-auto shadow-2xl bg-white/90 backdrop-blur-sm text-center">
          <CardHeader className="pb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-orange-600 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
              <XCircle className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg text-gray-600">
              Sorry, <strong>{member?.full_name}</strong>.
            </p>
            <div className="bg-red-50 text-red-700 p-3 rounded-lg">
                <p className="font-semibold">{accessDeniedReason}</p>
            </div>
            <p className="text-gray-500">
              Please see the front desk for assistance or to purchase a pass.
            </p>
            <div className="mt-6 text-sm text-gray-500">
              Returning to main screen...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
