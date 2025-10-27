'use client';

import { useState, useEffect } from 'react';
import { WalletMultiButton } from '@/contexts/WalletContext';
import { useSolana } from '@/contexts/SolanaContext';
import ChargingFeed from '@/components/ChargingFeed';
import Dashboard from '@/components/Dashboard';
import ChargePointMap from '@/components/ChargePointMap';
import SolanaPay from '@/components/SolanaPay';
import WalletConnection from '@/components/WalletConnection';
import ClientOnly from '@/components/ClientOnly';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Battery, MapPin, Activity, Wallet } from 'lucide-react';

export default function Home() {
  const { connected, balance, loading, error } = useSolana();
  const [activeTab, setActiveTab] = useState('feed');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-3 sm:py-0 sm:h-16 gap-3 sm:gap-0">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-green-600 rounded-lg shrink-0">
                <Battery className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">DeCharge</h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Powering the EVolution on Solana</p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
              <ClientOnly
                fallback={
                  <div className="flex items-center space-x-2 text-sm text-gray-400">
                    <Wallet className="w-4 h-4" />
                    <span className="text-xs sm:text-sm">0.0000 SOL</span>
                  </div>
                }
              >
                {connected && (
                  <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                    <Wallet className="w-4 h-4" />
                    <span>{balance.toFixed(4)} SOL</span>
                  </div>
                )}
              </ClientOnly>
              <ClientOnly
                fallback={
                  <div className="flex items-center space-x-2">
                    <div className="w-32 h-10 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  </div>
                }
              >
                <div className="flex flex-wrap items-center gap-2">
                  <WalletMultiButton />
                  <WalletConnection />
                </div>
              </ClientOnly>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex w-full overflow-x-auto sm:grid sm:grid-cols-5">
            <TabsTrigger value="feed" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm whitespace-nowrap shrink-0">
              <Activity className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Live Feed</span>
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm whitespace-nowrap shrink-0">
              <Battery className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm whitespace-nowrap shrink-0">
              <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Map</span>
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm whitespace-nowrap shrink-0">
              <Wallet className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Payments</span>
            </TabsTrigger>
            <TabsTrigger value="about" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm whitespace-nowrap shrink-0">
              <Wallet className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>About</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Live Charging Feed
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Real-time visualization of verified charging sessions and DePoints earned
              </p>
            </div>
            <ChargingFeed />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Your Dashboard
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Track your charging sessions, DePoints balance, and sustainability impact
              </p>
            </div>
            <Dashboard />
          </TabsContent>

          <TabsContent value="map" className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Charging Station Map
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Find available charging stations and start your charging session
              </p>
            </div>
            <ChargePointMap />
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Solana Pay
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Send and receive payments using Solana Pay for seamless micropayments
              </p>
            </div>
            <SolanaPay />
          </TabsContent>

          <TabsContent value="about" className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                About DeCharge
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Learn about our mission to bridge digital economies with sustainable energy
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Battery className="w-5 h-5 text-green-600" />
                    <span>DePoints Economy</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Earn tokenized DePoints for every watt of energy consumed during EV charging sessions. 
                    DePoints represent your real-world sustainability impact on the blockchain.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <span>Real-time Tracking</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Live visualization of charging sessions across the network. See energy consumption, 
                    DePoints earned, and environmental impact in real-time.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Wallet className="w-5 h-5 text-purple-600" />
                    <span>Solana Integration</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Built on Solana for fast, low-cost transactions. Use Solana Pay for seamless 
                    micropayments and trade DePoints on the decentralized marketplace.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}