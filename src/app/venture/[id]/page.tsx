'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { MapPin, Users, TrendingUp, Clock, Star, ArrowLeft, Heart, Share2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { FlagSuspiciousActivity } from '@/components/FlagSuspiciousActivity';

interface Venture {
  id: string;
  title: string;
  location: string;
  description: string;
  long_description?: string;
  funding_goal: number;
  amount_raised: number;
  profit_share_percentage: number;
  duration_months: number;
  category: string;
  status: string;
  trust_level: number;
  backers_count: number;
  total_invested: number;
  investments?: Array<{
    id: string;
    investor_wallet: string;
    amount: number;
    created_at: string;
  }>;
  profit_reports?: Array<{
    id: string;
    month: string;
    profit_amount: number;
    status: string;
    created_at: string;
  }>;
  profiles?: {
    wallet_address: string;
    trust_level: number;
    successful_reports: number;
    failed_reports: number;
  };
}

export default function VentureDetailsPage() {
  const { id } = useParams();
  const { connected, publicKey } = useWallet();
  const [fundAmount, setFundAmount] = useState('');
  const [isFunding, setIsFunding] = useState(false);
  const [venture, setVenture] = useState<Venture | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch venture data from API
  useEffect(() => {
    const fetchVenture = async () => {
      try {
        const response = await fetch(`/api/ventures/${id}`);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch venture');
        }
        
        setVenture(data);
      } catch (err) {
        console.error('Error fetching venture:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch venture');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchVenture();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-muted">Loading venture details...</p>
        </div>
      </div>
    );
  }

  if (error || !venture) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <strong>Error:</strong> {error || 'Venture not found'}
          </div>
          <Link href="/" className="text-primary hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const progress = (venture.amount_raised / venture.funding_goal) * 100;

  const handleFundVenture = async () => {
    if (!connected || !publicKey || !fundAmount) {
      alert('Please connect your wallet and enter a funding amount.');
      return;
    }
    
    setIsFunding(true);
    try {
      // Create investment via API
      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ventureId: venture.id,
          investorWallet: publicKey.toBase58(),
          amount: parseFloat(fundAmount) * 100, // Convert to cents
          transactionHash: `mock_tx_${Date.now()}`, // In real app, this would come from blockchain
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Investment failed');
      }

      alert(`Successfully funded ${fundAmount} USDC to ${venture.title}!`);
      setFundAmount('');
      
      // Refresh venture data
      const updatedResponse = await fetch(`/api/ventures/${id}`);
      const updatedData = await updatedResponse.json();
      if (updatedResponse.ok) {
        setVenture(updatedData);
      }
    } catch (error) {
      console.error('Funding failed:', error);
      alert(`Funding failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsFunding(false);
    }
  };

  // Generate funds usage breakdown (mock for now)
  const fundsUsage = [
    { item: "Equipment & Materials", amount: Math.round(venture.funding_goal * 0.6) },
    { item: "Marketing & Promotion", amount: Math.round(venture.funding_goal * 0.2) },
    { item: "Operating Expenses", amount: Math.round(venture.funding_goal * 0.15) },
    { item: "Contingency", amount: Math.round(venture.funding_goal * 0.05) },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center text-text-muted hover:text-primary transition-colors mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Ventures
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-lg card-shadow overflow-hidden mb-8">
              <Image
                src="/api/placeholder/800/600"
                alt={venture.title}
                width={800}
                height={600}
                className="w-full h-auto object-cover"
              />
              <div className="p-6">
                <h1 className="text-3xl font-bold text-foreground mb-4">{venture.title}</h1>
                <p className="text-text-muted flex items-center mb-4">
                  <MapPin className="h-5 w-5 mr-2 text-primary-green" />
                  {venture.location}
                </p>
                <p className="text-foreground text-lg leading-relaxed">
                  {venture.long_description || venture.description}
                </p>
              </div>
            </div>

            {/* Funds Usage */}
            <div className="bg-card rounded-lg card-shadow p-6 mb-8">
              <h2 className="text-xl font-semibold text-foreground mb-4">How Funds Will Be Used</h2>
              <ul className="list-disc list-inside space-y-2 text-foreground">
                {fundsUsage.map((item, index) => (
                  <li key={index} className="flex justify-between items-center">
                    <span>{item.item}</span>
                    <span className="font-medium">RM {item.amount.toLocaleString()}</span>
                  </li>
                ))}
                <li className="flex justify-between items-center font-bold border-t border-border mt-4 pt-4">
                  <span>Total</span>
                  <span>RM {venture.funding_goal.toLocaleString()}</span>
                </li>
              </ul>
            </div>

            {/* Backers List */}
            <div className="bg-card rounded-lg card-shadow p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Backers ({venture.backers_count})</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {venture.investments?.slice(0, 12).map((investment, index) => (
                  <div key={investment.id} className="bg-muted-green/20 rounded-md p-3 text-center">
                    <p className="font-semibold text-primary-green">Backer #{index + 1}</p>
                    <p className="text-sm text-text-muted">RM {(investment.amount / 100).toLocaleString()}</p>
                  </div>
                )) || (
                  <div className="col-span-full text-center text-text-muted py-8">
                    No backers yet. Be the first to support this venture!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Funding Details */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-card rounded-lg card-shadow p-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Funding Details</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Funding Goal:</span>
                  <span className="font-semibold text-foreground">RM {venture.funding_goal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Raised So Far:</span>
                  <span className="font-semibold text-primary-green">RM {venture.amount_raised.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Remaining:</span>
                  <span className="font-semibold text-primary-gold">RM {(venture.funding_goal - venture.amount_raised).toLocaleString()}</span>
                </div>
                <div className="w-full bg-muted-green rounded-full h-3">
                  <div
                    className="bg-primary-green h-3 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  ></div>
                </div>
                <p className="text-sm text-text-muted text-center">{Math.round(progress)}% Funded</p>
              </div>

              <div className="border-t border-border pt-6 space-y-4 mb-6">
                <div className="flex items-center space-x-2 text-foreground">
                  <TrendingUp className="h-5 w-5 text-primary-green" />
                  <span>{venture.profit_share_percentage}% Profit Share</span>
                </div>
                <div className="flex items-center space-x-2 text-foreground">
                  <Clock className="h-5 w-5 text-accent-gold" />
                  <span>{venture.duration_months} Months Agreement</span>
                </div>
                <div className="flex items-center space-x-2 text-foreground">
                  <Users className="h-5 w-5 text-accent-green" />
                  <span>{venture.backers_count} Backers</span>
                </div>
                <div className="flex items-center space-x-2 text-foreground">
                  <Star className="h-5 w-5 text-primary-gold" />
                  <span>Trust Level {venture.trust_level}</span>
                </div>
              </div>

              {/* Funding Input */}
              {venture.status === 'active' && (
                <div className="border-t border-border pt-6">
                  <label htmlFor="fundAmount" className="block text-sm font-medium text-foreground mb-2">
                    Amount to Fund (USDC)
                  </label>
                  <input
                    type="number"
                    id="fundAmount"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder="e.g., 50"
                    min="1"
                    step="any"
                    className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent mb-4"
                    disabled={!connected || isFunding}
                  />
                  <button
                    onClick={handleFundVenture}
                    className="w-full bg-primary hover:bg-accent-green text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!connected || isFunding || !fundAmount}
                  >
                    {isFunding ? 'Processing...' : connected ? 'Fund This Venture' : 'Connect Wallet to Fund'}
                  </button>
                </div>
              )}

              {venture.status !== 'active' && (
                <div className="border-t border-border pt-6">
                  <div className="bg-muted-gold/20 border border-primary-gold/30 rounded-lg p-4 text-center">
                    <p className="text-primary-gold font-medium">
                      {venture.status === 'fully_funded' ? 'Fully Funded!' : 
                       venture.status === 'under_review' ? 'Under Review' :
                       venture.status === 'suspended' ? 'Suspended' : 'Completed'}
                    </p>
                  </div>
                </div>
              )}

              {/* Social Actions */}
              <div className="flex justify-center space-x-4 mt-6 pt-6 border-t border-border">
                <button className="flex items-center space-x-2 text-text-muted hover:text-primary transition-colors">
                  <Heart className="h-5 w-5" />
                  <span className="text-sm">Save</span>
                </button>
                <button className="flex items-center space-x-2 text-text-muted hover:text-primary transition-colors">
                  <Share2 className="h-5 w-5" />
                  <span className="text-sm">Share</span>
                </button>
                <FlagSuspiciousActivity
                  ventureId={parseInt(venture.id)}
                  ventureTitle={venture.title}
                  onFlagSubmitted={(reason, evidenceHash) => {
                    console.log('Flag submitted:', reason, evidenceHash);
                    // Handle flag submission
                  }}
                />
              </div>
            </div>

            {/* Risk Notice */}
            <div className="bg-muted-gold/20 border border-primary-gold/30 rounded-lg p-4 mt-6">
              <h3 className="font-semibold text-primary-gold mb-2">Investment Notice</h3>
              <p className="text-sm text-text-muted">
                Investing in micro-ventures carries inherent risks, including potential loss of capital.
                SukukFi facilitates Shariah-compliant profit-sharing, but does not guarantee returns.
                Please invest responsibly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}