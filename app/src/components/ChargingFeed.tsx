'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Battery, Zap, Clock, MapPin } from 'lucide-react';

interface ChargingSession {
  id: string;
  chargePointCode: string;
  connectorId: string;
  userId: string;
  startTime: string;
  status: 'charging' | 'completed';
  energyConsumed: number;
  duration: number;
  depointsEarned: number;
  cost: number;
  endTime?: string;
}

export default function ChargingFeed() {
  const [sessions, setSessions] = useState<ChargingSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let socket: WebSocket | null = null;
    
    const connectWebSocket = () => {
      try {
        socket = new WebSocket('ws://localhost:3001');
        
        socket.onopen = () => {
          console.log('Connected to charging feed');
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            if (data.type === 'activeSessions') {
              setSessions(data.sessions);
              setLoading(false);
            } else if (data.type === 'sessionStarted') {
              setSessions(prev => [data.session, ...prev]);
            } else if (data.type === 'sessionUpdate') {
              setSessions(prev => 
                prev.map(session => 
                  session.id === data.session.id ? data.session : session
                )
              );
            } else if (data.type === 'sessionCompleted') {
              setSessions(prev => 
                prev.map(session => 
                  session.id === data.session.id ? data.session : session
                )
              );
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        socket.onerror = (error) => {
          console.error('WebSocket error:', error);
          setLoading(false);
        };

        socket.onclose = () => {
          console.log('Disconnected from charging feed');
          setLoading(false);
        };
      } catch (error) {
        console.error('Failed to connect to WebSocket:', error);
        setLoading(false);
      }
    };

    // Try to connect to WebSocket
    connectWebSocket();

    // Fallback: Load data from API if WebSocket fails
    const fallbackLoad = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/sessions');
        const data = await response.json();
        setSessions(data.sessions || []);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load sessions from API:', error);
        setLoading(false);
      }
    };

    // Set a timeout to try API fallback if WebSocket doesn't connect
    const timeout = setTimeout(fallbackLoad, 3000);

    return () => {
      if (socket) {
        socket.close();
      }
      clearTimeout(timeout);
    };
  }, []);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sessions.map((session) => (
          <Card key={session.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Battery className="w-5 h-5 text-green-600" />
                  <span>{session.chargePointCode}</span>
                </CardTitle>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  session.status === 'charging' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                }`}>
                  {session.status}
                </div>
              </div>
              <CardDescription className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>Connector {session.connectorId}</span>
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Zap className="w-4 h-4" />
                    <span>Energy</span>
                  </div>
                  <p className="text-lg font-semibold">
                    {session.energyConsumed.toFixed(2)} kWh
                  </p>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>Duration</span>
                  </div>
                  <p className="text-lg font-semibold">
                    {formatDuration(session.duration)}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-gray-600 dark:text-gray-400">DePoints Earned</p>
                    <p className="text-xl font-bold text-green-600">
                      {session.depointsEarned.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Cost</p>
                    <p className="text-lg font-semibold">
                      ₹{session.cost.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-500 dark:text-gray-400">
                Started: {formatTime(session.startTime)}
                {session.endTime && (
                  <span> • Ended: {formatTime(session.endTime)}</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {sessions.length === 0 && (
        <div className="text-center py-12">
          <Battery className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Active Sessions
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Charging sessions will appear here in real-time
          </p>
        </div>
      )}
    </div>
  );
}
