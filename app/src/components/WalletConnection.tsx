'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Button } from '@/components/ui/button';
import { Wallet, Loader2, AlertCircle } from 'lucide-react';

export default function WalletConnection() {
  const { wallet, connect, connecting, connected, disconnect, publicKey } = useWallet();
  const [error, setError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleConnect = async () => {
    if (!wallet) {
      setError('No wallet selected');
      return;
    }

    try {
      setError(null);
      console.log('Attempting to connect to wallet:', wallet.name);
      await connect();
      console.log('Wallet connection successful');
    } catch (err: any) {
      console.error('Wallet connection failed:', err);
      setError(err.message || 'Failed to connect wallet');
    }
  };

  const handleDisconnect = () => {
    try {
      disconnect();
      setError(null);
    } catch (err: any) {
      console.error('Wallet disconnection failed:', err);
      setError(err.message || 'Failed to disconnect wallet');
    }
  };

  if (connected && publicKey) {
    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
          <Wallet className="w-4 h-4" />
          <span className="font-mono text-xs">
            {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
          </span>
        </div>
        <Button onClick={handleDisconnect} variant="outline" size="sm">
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button 
        onClick={handleConnect} 
        disabled={connecting || !wallet}
        className="w-full"
      >
        {connecting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            <Wallet className="w-4 h-4 mr-2" />
            Connect Wallet
          </>
        )}
      </Button>
      
      {error && (
        <div className="flex items-center space-x-2 text-red-600 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      
      {!wallet && (
        <div className="text-sm text-gray-500 text-center">
          Please select a wallet from the dropdown above
        </div>
      )}
    </div>
  );
}
