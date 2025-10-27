'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Battery, Clock, CheckCircle, XCircle, AlertCircle, StopCircle, CreditCard } from 'lucide-react';

interface ChargePoint {
  code: string;
  name: string;
  no_of_connectors: number;
  location: {
    city: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  status: 'active' | 'maintenance' | 'offline';
  pricing: {
    time_based: { rate: number; unit: string };
    energy_based: { rate: number; unit: string };
  };
  connectors: Array<{
    id: string;
    type: string;
    power_kw: number;
    status: 'available' | 'occupied' | 'maintenance' | 'offline';
  }>;
}

interface ChargingSession {
  id: string;
  chargePointCode: string;
  connectorId: string;
  userId: string;
  startTime: string;
  status: 'charging' | 'completed';
  energyConsumed?: number;
  duration?: number;
  depointsEarned?: number;
  cost?: number;
  endTime?: string;
}

export default function ChargePointMap() {
  const [chargePoints, setChargePoints] = useState<ChargePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPoint, setSelectedPoint] = useState<ChargePoint | null>(null);
  const [filter, setFilter] = useState<'all' | 'available' | 'active'>('all');
  const [activeSessions, setActiveSessions] = useState<ChargingSession[]>([]);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [completedSession, setCompletedSession] = useState<ChargingSession | null>(null);

  useEffect(() => {
    loadChargePoints();
    loadActiveSessions();
  }, []);

  const loadChargePoints = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3001/api/charge-points');
      const data = await response.json();
      setChargePoints(data.charge_points);
    } catch (error) {
      console.error('Error loading charge points:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadActiveSessions = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/sessions');
      const data = await response.json();
      setActiveSessions(data.sessions.filter((s: ChargingSession) => s.status === 'charging'));
    } catch (error) {
      console.error('Error loading active sessions:', error);
    }
  };

  const getActiveSession = (chargePointCode: string, connectorId: string) => {
    return activeSessions.find(
      session => 
        session.chargePointCode === chargePointCode && 
        session.connectorId === connectorId &&
        session.userId === 'user123'
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'occupied':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'maintenance':
        return <AlertCircle className="w-4 h-4 text-orange-600" />;
      case 'offline':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <XCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-200';
      case 'occupied':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-200';
      case 'maintenance':
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900 dark:text-orange-200';
      case 'offline':
        return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const filteredPoints = chargePoints.filter(point => {
    if (filter === 'all') return true;
    if (filter === 'available') {
      return point.connectors.some(conn => conn.status === 'available');
    }
    if (filter === 'active') {
      return point.status === 'active';
    }
    return true;
  });

  const startChargingSession = async (chargePoint: ChargePoint, connectorId: string) => {
    try {
      const response = await fetch('http://localhost:3001/api/sessions/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chargePointCode: chargePoint.code,
          connectorId,
          userId: 'user123', // In a real app, this would be the actual user ID
        }),
      });

      if (response.ok) {
        const session = await response.json();
        alert(`Charging session started! Session ID: ${session.id}`);
        // Refresh the charge points to update connector status
        loadChargePoints();
        loadActiveSessions();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error starting charging session:', error);
      alert('Failed to start charging session');
    }
  };

  const stopChargingSession = async (chargePoint: ChargePoint, connectorId: string) => {
    const session = getActiveSession(chargePoint.code, connectorId);
    
    if (!session) {
      alert('No active session found');
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/sessions/${session.id}/stop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const completedSession = await response.json();
        setCompletedSession(completedSession);
        setShowPaymentDialog(true);
        // Refresh data
        loadChargePoints();
        loadActiveSessions();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error stopping charging session:', error);
      alert('Failed to stop charging session');
    }
  };

  const handlePayment = () => {
    // In a real app, this would integrate with payment gateway
    if (completedSession) {
      alert(`Payment successful! ₹${completedSession.cost?.toFixed(2)} has been charged. You earned ${completedSession.depointsEarned} DePoints!`);
      setShowPaymentDialog(false);
      setCompletedSession(null);
    }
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
      {/* Filter Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          All Stations
        </button>
        <button
          onClick={() => setFilter('available')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'available'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          Available
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'active'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
          }`}
        >
          Active
        </button>
      </div>

      {/* Charge Points Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPoints.map((point) => (
          <Card 
            key={point.code} 
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedPoint?.code === point.code ? 'ring-2 ring-green-600' : ''
            }`}
            onClick={() => setSelectedPoint(point)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span>{point.name}</span>
                </CardTitle>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(point.status)}`}>
                  {point.status}
                </div>
              </div>
              <CardDescription className="flex items-center space-x-1">
                <span>{point.location.city}</span>
                <span>•</span>
                <span>{point.location.address}</span>
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Connectors */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Connectors</h4>
                <div className="space-y-1">
                  {point.connectors.map((connector) => {
                    const session = getActiveSession(point.code, connector.id);
                    return (
                      <div key={connector.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(connector.status)}
                          <span className="text-sm font-medium">{connector.id}</span>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            {connector.type} • {connector.power_kw}kW
                          </span>
                        </div>
                        {connector.status === 'available' && !session && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startChargingSession(point, connector.id);
                            }}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                          >
                            Start
                          </button>
                        )}
                        {session && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              stopChargingSession(point, connector.id);
                            }}
                            className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors flex items-center space-x-1"
                          >
                            <StopCircle className="w-3 h-3" />
                            <span>Stop</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pricing */}
              <div className="border-t pt-3">
                <h4 className="font-medium text-sm mb-2">Pricing</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Time-based:</span>
                    <p className="font-semibold">
                      ₹{point.pricing.time_based.rate}/{point.pricing.time_based.unit}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Energy-based:</span>
                    <p className="font-semibold">
                      ₹{point.pricing.energy_based.rate}/{point.pricing.energy_based.unit}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPoints.length === 0 && (
        <div className="text-center py-12">
          <Battery className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Charging Stations Found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your filters or check back later
          </p>
        </div>
      )}

      {/* Payment Dialog */}
      {showPaymentDialog && completedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Charging Complete</h3>
              <button
                onClick={() => {
                  setShowPaymentDialog(false);
                  setCompletedSession(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Energy Consumed:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {completedSession.energyConsumed?.toFixed(2)} kWh
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Duration:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {Math.floor(completedSession.duration! / 60)} min
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">DePoints Earned:</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    {completedSession.depointsEarned} DePoints
                  </span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex items-center justify-between text-lg">
                    <span className="text-gray-900 dark:text-white font-bold">Total Cost:</span>
                    <span className="font-bold text-green-600">
                      ₹{completedSession.cost?.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPaymentDialog(false);
                    setCompletedSession(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePayment}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
