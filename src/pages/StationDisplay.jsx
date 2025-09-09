import React, { useState, useEffect, useCallback } from "react";
import { Visit, Station, Member } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Play, 
  Square, 
  Clock, 
  User as UserIcon,
  RefreshCw,
  Monitor,
  LogIn,
  ArrowRight,
  Hourglass
} from "lucide-react";
import { format, differenceInMinutes, addMinutes } from "date-fns";
import { updateVisitActivityStatus } from "@/api/functions";

// --- Calculation Engine ---
const calculateProjectedTimes = (visit) => {
    if (!visit.selected_activities || visit.selected_activities.length === 0) {
        return { ...visit, processed_activities: [] };
    }

    let currentTime = new Date(visit.check_in_time);
    const processed_activities = [];

    // Ensure activities are sorted by order
    const sortedActivities = [...visit.selected_activities].sort((a, b) => a.order - b.order);

    for (const activity of sortedActivities) {
        let projected_start_time;

        if (activity.status === 'completed' && activity.end_time) {
            projected_start_time = new Date(activity.start_time);
            currentTime = new Date(activity.end_time);
        } else if (activity.status === 'active' && activity.start_time) {
            projected_start_time = new Date(activity.start_time);
            currentTime = new Date(activity.start_time);
        } else { // pending
            projected_start_time = new Date(currentTime);
        }

        const projected_end_time = addMinutes(projected_start_time, activity.duration);

        processed_activities.push({
            ...activity,
            projected_start_time,
            projected_end_time,
        });

        // Update currentTime for the next iteration, unless the current one is active
        if (activity.status !== 'active') {
             currentTime = projected_end_time;
        }
    }

    return { ...visit, processed_activities };
};


export default function StationDisplay() {
  const [processedVisits, setProcessedVisits] = useState([]);
  const [station, setStation] = useState(null);
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());

  const urlParams = new URLSearchParams(window.location.search);
  const stationId = urlParams.get('stationId');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = useCallback(async () => {
    if (!stationId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [stationData, visitsData, membersData] = await Promise.all([
        Station.get(stationId),
        Visit.filter({ status: 'active' }),
        Member.list()
      ]);

      setStation(stationData);
      setMembers(membersData);
      
      const relevantVisits = visitsData.filter(visit => 
        visit.selected_activities?.some(activity => activity.station_id === stationId || visit.processed_activities?.some(pa => pa.station_id === stationId))
      );

      const enrichedVisits = relevantVisits.map(v => calculateProjectedTimes(v));
      setProcessedVisits(enrichedVisits);
      setLastUpdate(new Date());

    } catch (error) {
      console.error('Error loading station display data:', error);
    }
    setIsLoading(false);
  }, [stationId]);

  useEffect(() => {
    if (stationId) {
      loadData();
      const interval = setInterval(loadData, 15000);
      return () => clearInterval(interval);
    }
  }, [stationId, loadData]);

  const updateActivityStatus = async (visitId, newStatus) => {
    try {
      const response = await updateVisitActivityStatus({
        visitId,
        stationId,
        newStatus
      });
      
      if (response.data.success) {
        loadData();
      } else {
        alert('Error updating activity. Please try again.');
      }
    } catch (error) {
      console.error('Error updating activity status:', error);
      alert('Error updating activity. Please try again.');
    }
  };

  if (!stationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="p-8">
            <Monitor className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">Station ID Required</h2>
            <p className="text-gray-600">Please add ?stationId=YOUR_STATION_ID to the URL</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading && !station) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 mx-auto animate-spin text-blue-600 mb-4" />
          <p className="text-xl text-gray-600">Loading station display...</p>
        </div>
      </div>
    );
  }
  
  if (!station) return <div>Station not found.</div>;
  
  const getMemberName = (memberId) => members.find(m => m.member_id === memberId)?.full_name || memberId;

  const activeOnThisStation = processedVisits.filter(v => v.processed_activities.some(a => a.station_id === stationId && a.status === 'active'));
  const queuedForThisStation = processedVisits.filter(v => {
      if (activeOnThisStation.some(activeV => activeV.id === v.id)) return false;
      const nextActivity = v.processed_activities.find(a => a.status === 'pending');
      return nextActivity?.station_id === stationId;
  });

  const getNextStationName = (visit) => {
    const activeActivity = visit.processed_activities.find(a => a.status === 'active');
    if (!activeActivity) return 'None';
    const nextActivity = visit.processed_activities.find(a => a.order === activeActivity.order + 1);
    return nextActivity ? station.name : 'Workout Complete';
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Card className="mb-8 bg-gray-800/50 border-gray-700 shadow-xl">
          <CardHeader className="text-center py-6">
            <CardTitle className="text-5xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
              {station.name}
            </CardTitle>
            <div className="flex justify-center items-center gap-6 mt-4 text-sm text-gray-400">
              <span>Capacity: {station.capacity}</span>
              <span>•</span>
              <span>Updated: {format(lastUpdate, 'HH:mm:ss')}</span>
              <Button variant="outline" size="sm" onClick={loadData} className="ml-4 bg-gray-700 border-gray-600 hover:bg-gray-600">
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Members Column */}
          <div className="space-y-6">
            <h2 className="text-3xl font-semibold flex items-center gap-3 text-green-400"><LogIn className="w-8 h-8"/> Active Now</h2>
            {activeOnThisStation.length > 0 ? activeOnThisStation.map(visit => {
                const activity = visit.processed_activities.find(a => a.station_id === stationId && a.status === 'active');
                if (!activity) return null;

                const elapsedTime = differenceInMinutes(currentTime, new Date(activity.start_time));
                const progress = Math.min((elapsedTime / activity.duration) * 100, 100);

                return (
                  <Card key={visit.id} className="bg-gray-800/60 border-green-500/50 shadow-lg transform hover:scale-105 transition-transform duration-300">
                    <CardHeader>
                      <CardTitle className="text-2xl font-bold text-white">{getMemberName(visit.member_id)}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                          <div className="flex justify-between items-baseline mb-1">
                              <span className="text-sm text-gray-300">Time Elapsed</span>
                              <span className="font-mono text-lg">{elapsedTime} / {activity.duration} min</span>
                          </div>
                          <Progress value={progress} className="h-2 [&>*]:bg-green-500" />
                      </div>
                      <div className="flex justify-between items-center text-gray-300 pt-3 border-t border-gray-700">
                          <span className="flex items-center gap-2"><ArrowRight className="w-4 h-4 text-blue-400"/> Next Up</span>
                          <span className="font-semibold text-white">{getNextStationName(visit)}</span>
                      </div>
                    </CardContent>
                    <CardContent>
                       <Button onClick={() => updateActivityStatus(visit.id, 'completed')} className="w-full h-14 text-xl bg-blue-600 hover:bg-blue-700">
                          <Square className="w-8 h-8 mr-3" /> Complete Exercise
                        </Button>
                    </CardContent>
                  </Card>
                );
            }) : (
                <Card className="bg-gray-800/50 border-gray-700 border-dashed">
                    <CardContent className="text-center py-16 text-gray-500">
                        <UserIcon className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold">Station is Available</h3>
                        <p>No members are currently active here.</p>
                    </CardContent>
                </Card>
            )}
          </div>

          {/* Queued Members Column */}
          <div className="space-y-6">
            <h2 className="text-3xl font-semibold flex items-center gap-3 text-yellow-400"><Hourglass className="w-8 h-8"/> In Queue</h2>
            {queuedForThisStation.length > 0 ? queuedForThisStation.map(visit => {
                const activity = visit.processed_activities.find(a => a.station_id === stationId && a.status === 'pending');
                 if (!activity) return null;

                 return (
                    <Card key={visit.id} className="bg-gray-800/60 border-yellow-500/50 shadow-lg">
                        <CardHeader className="flex flex-row justify-between items-start">
                            <div>
                               <CardTitle className="text-2xl font-bold text-white">{getMemberName(visit.member_id)}</CardTitle>
                               <p className="text-sm text-gray-400">Checked in at {format(new Date(visit.check_in_time), 'HH:mm')}</p>
                            </div>
                            <div className="text-right">
                               <p className="text-sm text-gray-300">Anticipated Start</p>
                               <p className="font-bold text-xl text-yellow-300">{format(activity.projected_start_time, 'HH:mm')}</p>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Button onClick={() => updateActivityStatus(visit.id, 'active')} className="w-full h-14 text-xl bg-green-600 hover:bg-green-700">
                              <Play className="w-8 h-8 mr-3" /> Start Exercise
                            </Button>
                        </CardContent>
                    </Card>
                 );
            }) : (
                <Card className="bg-gray-800/50 border-gray-700 border-dashed">
                    <CardContent className="text-center py-16 text-gray-500">
                        <UserIcon className="w-16 h-16 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold">Queue is Empty</h3>
                        <p>No members are scheduled for this station next.</p>
                    </CardContent>
                </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}