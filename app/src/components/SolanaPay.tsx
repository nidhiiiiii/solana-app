'use client';

import { useState } from 'react';
import { useSolana } from '@/contexts/SolanaContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QrCode, Copy, Check, CreditCard, Zap } from 'lucide-react';
import QRCode from 'qrcode';

interface PaymentRequest {
  amount: number;
  recipient: string;
  label: string;
  message: string;
  qrCode: string;
  url: string;
}

export default function SolanaPay() {
  const { connected, sendPayment } = useSolana();
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequest | null>(null);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [label, setLabel] = useState('DeCharge Payment');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // DeCharge payment recipient address (placeholder)
  const DEPCHARGE_RECIPIENT = 'DeCharg111111111111111111111111111111111111';

  const generatePaymentRequest = async () => {
    if (!amount || !recipient) return;

    try {
      setLoading(true);
      
      const paymentAmount = parseFloat(amount);
      const lamports = Math.floor(paymentAmount * 1e9); // Convert SOL to lamports
      
      // Create Solana Pay URL
      const baseUrl = 'https://decharge.app/pay';
      const params = new URLSearchParams({
        amount: lamports.toString(),
        recipient: recipient,
        label: label,
        message: message,
      });
      
      const paymentUrl = `${baseUrl}?${params.toString()}`;
      
      // Generate QR Code
      const qrCodeDataUrl = await QRCode.toDataURL(paymentUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });

      setPaymentRequest({
        amount: paymentAmount,
        recipient,
        label,
        message,
        qrCode: qrCodeDataUrl,
        url: paymentUrl,
      });
    } catch (error) {
      console.error('Error generating payment request:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDirectPayment = async () => {
    if (!amount || !recipient) return;

    try {
      setLoading(true);
      const paymentAmount = parseFloat(amount);
      const { PublicKey } = await import('@solana/web3.js');
      const recipientPubkey = new PublicKey(recipient);
      
      const signature = await sendPayment(recipientPubkey, paymentAmount);
      
      if (signature) {
        alert(`Payment successful! Transaction: ${signature}`);
        // Reset form
        setAmount('');
        setRecipient('');
        setMessage('');
        setPaymentRequest(null);
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const quickAmounts = [0.001, 0.01, 0.1, 1.0]; // SOL amounts

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <span>Solana Pay</span>
          </CardTitle>
          <CardDescription>
            Connect your wallet to use Solana Pay for micropayments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              Please connect your Solana wallet to continue
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <span>Create Payment Request</span>
          </CardTitle>
          <CardDescription>
            Generate a Solana Pay QR code or send a direct payment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (SOL)</Label>
              <Input
                id="amount"
                type="number"
                step="0.001"
                placeholder="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                {quickAmounts.map((quickAmount) => (
                  <Button
                    key={quickAmount}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(quickAmount.toString())}
                  >
                    {quickAmount} SOL
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipient">Recipient Address</Label>
              <Input
                id="recipient"
                placeholder="Enter Solana address"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRecipient(DEPCHARGE_RECIPIENT)}
              >
                Use DeCharge Address
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="label">Label (Optional)</Label>
            <Input
              id="label"
              placeholder="Payment description"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message (Optional)</Label>
            <Input
              id="message"
              placeholder="Additional message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="flex space-x-2">
            <Button
              onClick={generatePaymentRequest}
              disabled={loading || !amount || !recipient}
              className="flex-1"
            >
              <QrCode className="w-4 h-4 mr-2" />
              Generate QR Code
            </Button>
            <Button
              onClick={handleDirectPayment}
              disabled={loading || !amount || !recipient}
              variant="outline"
              className="flex-1"
            >
              <Zap className="w-4 h-4 mr-2" />
              Send Direct Payment
            </Button>
          </div>
        </CardContent>
      </Card>

      {paymentRequest && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <QrCode className="w-5 h-5 text-green-600" />
              <span>Payment Request</span>
            </CardTitle>
            <CardDescription>
              Share this QR code or URL to receive payment
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="bg-white p-4 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={paymentRequest.qrCode}
                    alt="Payment QR Code"
                    className="max-w-full h-auto"
                  />
                </div>
              </div>
              
              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <Label>Payment Details</Label>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Amount:</span>
                      <span className="font-semibold">{paymentRequest.amount} SOL</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Recipient:</span>
                      <span className="font-mono text-xs">{paymentRequest.recipient.slice(0, 8)}...</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Label:</span>
                      <span className="text-sm">{paymentRequest.label}</span>
                    </div>
                    {paymentRequest.message && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Message:</span>
                        <span className="text-sm">{paymentRequest.message}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Payment URL</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={paymentRequest.url}
                      readOnly
                      className="font-mono text-xs"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(paymentRequest.url)}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="text-xs text-gray-500 dark:text-gray-400">
                  <p>• Scan QR code with Solana Pay compatible wallet</p>
                  <p>• Or share the URL for web-based payments</p>
                  <p>• Payment will be processed on Solana network</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
