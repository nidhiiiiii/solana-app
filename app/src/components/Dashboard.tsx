'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSolana } from '@/contexts/SolanaContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Battery, Zap, TrendingUp, Award, Clock, MapPin } from 'lucide-react';

interface UserStats {
  totalDePoints: number;
  totalEnergyConsumed: number;
  totalSessions: number;
  totalCost: number;
  averageSessionDuration: number;
  co2Saved: number; // in kg
}

export default function Dashboard() {
  const { connected, publicKey, getDePointsBalance } = useSolana();
  const [stats, setStats] = useState<UserStats>({
    totalDePoints: 0,
    totalEnergyConsumed: 0,
    totalSessions: 0,
    totalCost: 0,
    averageSessionDuration: 0,
    co2Saved: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadUserStats = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get DePoints balance from blockchain
      const dePointsBalance = await getDePointsBalance();
      
      // Mock data - in a real app, this would come from your backend
      const mockStats: UserStats = {
        totalDePoints: dePointsBalance,
        totalEnergyConsumed: 1250.5, // kWh
        totalSessions: 45,
        totalCost: 25000, // INR
        averageSessionDuration: 45, // minutes
        co2Saved: 625.25, // kg CO2 saved
      };
      
      setStats(mockStats);
    } catch (error) {
      console.error('Error loading user stats:', error);
    } finally {
      setLoading(false);
    }
  }, [getDePointsBalance]);

  useEffect(() => {
    if (connected && publicKey) {
      loadUserStats();
    } else {
      setLoading(false);
    }
  }, [connected, publicKey, loadUserStats]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  if (!connected) {
    return (
      <div className="text-center py-12">
        <Battery className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Connect Your Wallet
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Connect your Solana wallet to view your charging dashboard
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total DePoints</CardTitle>
            <Award className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatNumber(stats.totalDePoints)}
            </div>
            <p className="text-xs text-muted-foreground">
              Earned from charging sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Consumed</CardTitle>
            <Zap className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalEnergyConsumed.toFixed(1)} kWh
            </div>
            <p className="text-xs text-muted-foreground">
              Total clean energy used
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Charging Sessions</CardTitle>
            <Battery className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalSessions}
            </div>
            <p className="text-xs text-muted-foreground">
              Total sessions completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CO₂ Saved</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {stats.co2Saved.toFixed(1)} kg
            </div>
            <p className="text-xs text-muted-foreground">
              Environmental impact
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-orange-600" />
              <span>Session Statistics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Average Duration</span>
              <span className="font-semibold">{stats.averageSessionDuration} minutes</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total Cost</span>
              <span className="font-semibold">{formatCurrency(stats.totalCost)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Average per Session</span>
              <span className="font-semibold">
                {formatCurrency(stats.totalCost / Math.max(stats.totalSessions, 1))}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span>Environmental Impact</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">CO₂ Saved</span>
              <span className="font-semibold text-green-600">
                {stats.co2Saved.toFixed(1)} kg
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Equivalent Trees</span>
              <span className="font-semibold">
                {Math.round(stats.co2Saved / 22)} trees planted
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Miles Driven</span>
              <span className="font-semibold">
                {(stats.totalEnergyConsumed * 4).toFixed(0)} miles
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <span>Recent Charging Sessions</span>
          </CardTitle>
          <CardDescription>
            Your latest charging activity and DePoints earned
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { location: 'Bengaluru - MG Road', energy: 15.2, depoints: 15200, time: '2 hours ago' },
              { location: 'Delhi - Dwarka', energy: 8.7, depoints: 8700, time: '1 day ago' },
              { location: 'Mumbai - Andheri', energy: 22.1, depoints: 22100, time: '2 days ago' },
            ].map((session, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="font-medium">{session.location}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{session.time}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">+{formatNumber(session.depoints)} DePoints</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{session.energy} kWh</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
