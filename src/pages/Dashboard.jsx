
import React, { useState, useEffect } from "react";
import { Visit, Station, Member, Protocol } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  Activity,
  Clock,
  TrendingUp,
  Dumbbell,
  Timer,
  AlertCircle,
  CheckCircle,
  ArrowRight // Added ArrowRight import
} from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const [visits, setVisits] = useState([]);
  const [stations, setStations] = useState([]);
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [visitsData, stationsData, membersData] = await Promise.all([
      Visit.list('-check_in_time'),
      Station.list(),
      Member.list()
    ]);
    setVisits(visitsData);
    setStations(stationsData);
    setMembers(membersData);
    setIsLoading(false);
  };

  const activeVisits = visits.filter(visit => visit.status === 'active');
  const todayVisits = visits.filter(visit => {
    const today = new Date().toDateString();
    return new Date(visit.check_in_time).toDateString() === today;
  });

  const getStationUtilization = (stationId) => {
    const activeCount = activeVisits.reduce((count, visit) => {
      const hasStation = visit.selected_activities?.some(activity =>
        activity.station_id === stationId && activity.status === 'active'
      );
      return hasStation ? count + 1 : count;
    }, 0);

    const station = stations.find(s => s.id === stationId);
    return station ? (activeCount / station.capacity) * 100 : 0;
  };

  const getWaitTime = (stationId) => {
    const utilization = getStationUtilization(stationId);
    const station = stations.find(s => s.id === stationId);

    if (utilization < 70) return 0;
    if (utilization < 90) return Math.round(station?.average_duration * 0.3);
    return Math.round(station?.average_duration * 0.6);
  };

  const getUtilizationColor = (utilization) => {
    if (utilization < 50) return "bg-green-500";
    if (utilization < 80) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getUtilizationStatus = (utilization) => {
    if (utilization < 50) return { label: "Available", icon: CheckCircle, color: "text-green-600" };
    if (utilization < 80) return { label: "Busy", icon: Clock, color: "text-yellow-600" };
    return { label: "Full", icon: AlertCircle, color: "text-red-600" };
  };

  const getMemberName = (memberId) => members.find(m => m.member_id === memberId)?.full_name || memberId;

  const getCurrentStation = (visit) => {
    const activeActivity = visit.selected_activities?.find(activity => activity.status === 'active');
    if (!activeActivity) return 'Transitioning';

    const station = stations.find(s => s.id === activeActivity.station_id);
    return station ? station.name : 'Unknown Station';
  };

  const getNextStation = (visit) => {
    const activities = visit.selected_activities || [];
    const activeActivity = activities.find(a => a.status === 'active');

    if (!activeActivity) {
      // No active activity, find the first pending one
      const nextActivity = activities.find(a => a.status === 'pending');
      if (nextActivity) {
        const station = stations.find(s => s.id === nextActivity.station_id);
        return station ? station.name : 'Unknown';
      }
      return 'None';
    }

    // Find the next activity after the current active one
    const currentOrder = activeActivity.order || 0;
    const nextActivity = activities.find(a => a.order === currentOrder + 1);

    if (nextActivity) {
      const station = stations.find(s => s.id === nextActivity.station_id);
      return station ? station.name : 'Unknown';
    }

    return 'Workout Complete';
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Live Facility Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Real-time gym utilization and member activity</p>
        </div>
        <div className="text-sm text-gray-500">
          Last updated: {format(new Date(), 'HH:mm:ss')}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Active Members</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{activeVisits.length}</div>
            <p className="text-xs text-blue-600">Currently in facility</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Today's Visits</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{todayVisits.length}</div>
            <p className="text-xs text-green-600">Total check-ins today</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Total Stations</CardTitle>
            <Dumbbell className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{stations.length}</div>
            <p className="text-xs text-purple-600">Available equipment</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700">Avg Utilization</CardTitle>
            <Activity className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">
              {stations.length ? Math.round(
                stations.reduce((sum, station) => sum + getStationUtilization(station.id), 0) / stations.length
              ) : 0}%
            </div>
            <p className="text-xs text-orange-600">Across all stations</p>
          </CardContent>
        </Card>
      </div>

      {/* Station Utilization */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            Real-Time Station Utilization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stations.map((station) => {
              const utilization = getStationUtilization(station.id);
              const waitTime = getWaitTime(station.id);
              const status = getUtilizationStatus(utilization);

              return (
                <Card key={station.id} className="bg-white border shadow-sm">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{station.name}</CardTitle>
                      <Badge variant="outline" className={`${status.color} border-current`}>
                        <status.icon className="w-3 h-3 mr-1" />
                        {status.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 capitalize">{station.category}</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Utilization</span>
                        <span className="font-medium">{Math.round(utilization)}%</span>
                      </div>
                      <Progress
                        value={utilization}
                        className="h-2"
                        indicatorClassName={getUtilizationColor(utilization)}
                      />
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-1">
                        <Timer className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Wait Time</span>
                      </div>
                      <span className={`font-medium ${waitTime > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                        {waitTime > 0 ? `${waitTime} min` : 'None'}
                      </span>
                    </div>

                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Capacity: {station.capacity}</span>
                      <span>Avg: {station.average_duration}min</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Members */}
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-green-600" />
            Active Members ({activeVisits.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeVisits.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No active members currently</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeVisits.map((visit) => {
                const member = members.find(m => m.member_id === visit.member_id);
                const currentStation = getCurrentStation(visit);
                const nextStation = getNextStation(visit);

                return (
                  <div key={visit.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-lg">{member?.full_name || visit.member_id}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <p className="text-sm text-gray-500">
                          Checked in: {format(new Date(visit.check_in_time), 'HH:mm')}
                        </p>
                        <div className="flex items-center gap-1">
                          <Activity className="w-4 h-4 text-blue-500" />
                          <span className="text-sm font-medium text-blue-700">
                            {currentStation}
                          </span>
                        </div>
                        {nextStation !== 'Workout Complete' && nextStation !== 'None' && (
                          <div className="flex items-center gap-1">
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-500">
                              Next: {nextStation}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-green-700 border-green-200">
                        {visit.estimated_duration || 60}min planned
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
