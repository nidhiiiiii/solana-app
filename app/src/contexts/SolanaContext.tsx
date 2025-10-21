'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';

interface SolanaContextType {
  connection: unknown;
  publicKey: PublicKey | null;
  connected: boolean;
  balance: number;
  loading: boolean;
  error: string | null;
  // DePoints token operations
  mintDePoints: () => Promise<string | null>;
  getDePointsBalance: () => Promise<number>;
  // Payment operations
  sendPayment: (to: PublicKey, amount: number) => Promise<string | null>;
  // Utility functions
  getBalance: () => Promise<void>;
}

const SolanaContext = createContext<SolanaContextType | undefined>(undefined);

export const useSolana = () => {
  const context = useContext(SolanaContext);
  if (context === undefined) {
    throw new Error('useSolana must be used within a SolanaProvider');
  }
  return context;
};

interface SolanaProviderProps {
  children: ReactNode;
}

export const SolanaProvider: React.FC<SolanaProviderProps> = ({ children }) => {
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // DePoints token mint address (this would be set after deploying the smart contract)
  // const DEPOINTS_MINT = new PublicKey('11111111111111111111111111111111'); // Placeholder

  const getBalance = useCallback(async () => {
    if (!publicKey || !connection) return;
    
    try {
      setLoading(true);
      const balance = await connection.getBalance(publicKey);
      setBalance(balance / LAMPORTS_PER_SOL);
      setError(null);
    } catch (err) {
      setError('Failed to fetch balance');
      console.error('Error fetching balance:', err);
    } finally {
      setLoading(false);
    }
  }, [publicKey, connection]);

  const mintDePoints = async (): Promise<string | null> => {
    if (!publicKey || !connection) {
      setError('Wallet not connected');
      return null;
    }

    try {
      setLoading(true);
      setError(null);

      // This is a placeholder implementation
      // In a real app, this would call your Anchor program
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: publicKey, // Placeholder
          lamports: 0, // Placeholder
        })
      );

      const signature = await connection.sendTransaction(transaction, []);
      await connection.confirmTransaction(signature);
      
      return signature;
    } catch (err) {
      setError('Failed to mint DePoints');
      console.error('Error minting DePoints:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getDePointsBalance = async (): Promise<number> => {
    if (!publicKey || !connection) {
      return 0;
    }

    try {
      // Placeholder implementation
      // In a real app, this would check the user's DePoints token balance
      return 0;
    } catch (err) {
      console.error('Error fetching DePoints balance:', err);
      return 0;
    }
  };

  const sendPayment = async (to: PublicKey, amount: number): Promise<string | null> => {
    if (!publicKey || !connection) {
      setError('Wallet not connected');
      return null;
    }

    try {
      setLoading(true);
      setError(null);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: to,
          lamports: amount * LAMPORTS_PER_SOL,
        })
      );

      const signature = await connection.sendTransaction(transaction, []);
      await connection.confirmTransaction(signature);
      
      // Refresh balance after payment
      await getBalance();
      
      return signature;
    } catch (err) {
      setError('Payment failed');
      console.error('Error sending payment:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      getBalance();
    } else {
      setBalance(0);
    }
  }, [connected, publicKey, connection, getBalance]);

  const value: SolanaContextType = {
    connection,
    publicKey,
    connected,
    balance,
    loading,
    error,
    mintDePoints,
    getDePointsBalance,
    sendPayment,
    getBalance,
  };

  return (
    <SolanaContext.Provider value={value}>
      {children}
    </SolanaContext.Provider>
  );
};
