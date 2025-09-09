import React, { useState, useEffect } from "react";
import { Visit, Station } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  Clock, 
  AlertCircle, 
  CheckCircle,
  Timer,
  TrendingUp,
  RefreshCw
} from "lucide-react";

export default function Utilization() {
  const [visits, setVisits] = useState([]);
  const [stations, setStations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [visitsData, stationsData] = await Promise.all([
      Visit.filter({ status: 'active' }),
      Station.list()
    ]);
    setVisits(visitsData);
    setStations(stationsData);
    setLastUpdate(new Date());
    setIsLoading(false);
  };

  const getStationStats = (station) => {
    const activeCount = visits.reduce((count, visit) => {
      const hasActiveActivity = visit.selected_activities?.some(activity => 
        activity.station_id === station.id && activity.status === 'active'
      ) || false;
      return hasActiveActivity ? count + 1 : count;
    }, 0);
    
    const utilization = (activeCount / station.capacity) * 100;
    const waitTime = utilization < 70 ? 0 : 
                   utilization < 90 ? Math.round(station.average_duration * 0.3) :
                   Math.round(station.average_duration * 0.6);
    
    return { activeCount, utilization, waitTime };
  };

  const getUtilizationColor = (utilization) => {
    if (utilization < 50) return "bg-green-500";
    if (utilization < 80) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getStatusInfo = (utilization) => {
    if (utilization < 50) return { 
      label: "Available", 
      icon: CheckCircle, 
      color: "text-green-600",
      bgColor: "bg-green-50 border-green-200"
    };
    if (utilization < 80) return { 
      label: "Busy", 
      icon: Clock, 
      color: "text-yellow-600",
      bgColor: "bg-yellow-50 border-yellow-200"
    };
    return { 
      label: "Full", 
      icon: AlertCircle, 
      color: "text-red-600",
      bgColor: "bg-red-50 border-red-200"
    };
  };

  const overallUtilization = stations.length ? 
    Math.round(stations.reduce((sum, station) => 
      sum + getStationStats(station).utilization, 0) / stations.length) : 0;

  const availableStations = stations.filter(station => 
    getStationStats(station).utilization < 80).length;

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Station Utilization
          </h1>
          <p className="text-gray-600 mt-1">Real-time capacity and wait times for all stations</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-500">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
          <Button 
            variant="outline" 
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Overall Utilization</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{overallUtilization}%</div>
            <Progress 
              value={overallUtilization} 
              className="mt-2 h-2"
              indicatorClassName={getUtilizationColor(overallUtilization)}
            />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Available Stations</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {availableStations}/{stations.length}
            </div>
            <p className="text-xs text-green-600 mt-1">Ready for use</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Active Members</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{visits.length}</div>
            <p className="text-xs text-purple-600 mt-1">Currently working out</p>
          </CardContent>
        </Card>
      </div>

      {/* Station Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {stations.map((station) => {
          const stats = getStationStats(station);
          const status = getStatusInfo(stats.utilization);
          
          return (
            <Card 
              key={station.id} 
              className={`${status.bgColor} border-2 transition-all duration-300 hover:shadow-lg`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold truncate">
                    {station.name}
                  </CardTitle>
                  <Badge variant="outline" className={`${status.color} border-current`}>
                    <status.icon className="w-3 h-3 mr-1" />
                    {status.label}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 capitalize">{station.category}</p>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Utilization Bar */}
                <div>
                  <div className="flex justify-between items-center text-sm mb-2">
                    <span className="text-gray-600">Capacity</span>
                    <span className="font-semibold">
                      {stats.activeCount}/{station.capacity}
                    </span>
                  </div>
                  <Progress 
                    value={stats.utilization} 
                    className="h-3 rounded-full"
                    indicatorClassName={getUtilizationColor(stats.utilization)}
                  />
                  <div className="text-xs text-gray-500 mt-1 text-center">
                    {Math.round(stats.utilization)}% utilized
                  </div>
                </div>

                {/* Wait Time */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Wait Time</span>
                  </div>
                  <span className={`font-semibold ${stats.waitTime > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                    {stats.waitTime > 0 ? `${stats.waitTime}min` : 'None'}
                  </span>
                </div>

                {/* Additional Info */}
                <div className="pt-2 border-t border-gray-200 text-xs text-gray-500 space-y-1">
                  <div className="flex justify-between">
                    <span>Avg Duration:</span>
                    <span>{station.average_duration}min</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className={station.is_active ? 'text-green-600' : 'text-red-600'}>
                      {station.is_active ? 'Active' : 'Maintenance'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {stations.length === 0 && (
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardContent className="text-center py-12">
            <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Stations Configured</h3>
            <p className="text-gray-500">Add stations to start tracking utilization</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}