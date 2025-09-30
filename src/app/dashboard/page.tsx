'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { TrendingUp, TrendingDown, DollarSign, Users, Clock, Star, Plus, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { ProfitReporting } from '@/components/ProfitReporting';
import { TrustLevelIndicator } from '@/components/TrustLevelIndicator';

interface UserProfile {
  trust_level: number;
  successful_reports: number;
  failed_reports: number;
  total_ventures: number;
  max_funding_limit: number;
}

interface Venture {
  id: string;
  title: string;
  status: string;
  funding_goal: number;
  amount_raised: number;
  profit_share_percentage: number;
  duration_months: number;
  backers_count: number;
  total_profit_shared: number;
  profit_reports?: Array<{
    id: string;
    month: string;
    profit_amount: number;
    status: string;
    created_at: string;
  }>;
}

interface Investment {
  id: string;
  venture_id: string;
  amount: number;
  total_returns: number;
  roi: number;
  ventures: {
    id: string;
    title: string;
    profit_share_percentage: number;
    status: string;
  };
}

export default function Dashboard() {
  const { connected, publicKey } = useWallet();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [myVentures, setMyVentures] = useState<Venture[]>([]);
  const [myInvestments, setMyInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch user data when wallet connects
  useEffect(() => {
    const fetchUserData = async () => {
      if (!connected || !publicKey) {
        setLoading(false);
        return;
      }

      try {
        const walletAddress = publicKey.toBase58();
        
        // Fetch user profile
        const profileResponse = await fetch(`/api/user/profile?walletAddress=${walletAddress}`);
        const profileData = await profileResponse.json();
        
        if (profileResponse.ok) {
          setUserProfile(profileData.profile);
        }

        // Fetch user's ventures
        const venturesResponse = await fetch(`/api/user/ventures?walletAddress=${walletAddress}`);
        const venturesData = await venturesResponse.json();
        
        if (venturesResponse.ok) {
          setMyVentures(venturesData.ventures || []);
        }

        // Fetch user's investments
        const investmentsResponse = await fetch(`/api/user/investments?walletAddress=${walletAddress}`);
        const investmentsData = await investmentsResponse.json();
        
        if (investmentsResponse.ok) {
          setMyInvestments(investmentsData.investments || []);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [connected, publicKey]);

  if (!connected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <div className="text-xl mb-4">Please connect your wallet to view the dashboard.</div>
          <Link href="/" className="text-primary hover:underline">Return to Home</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-muted">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <strong>Error:</strong> {error}
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="text-primary hover:underline"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Calculate total stats
  const totalProfitShared = myVentures.reduce((sum, venture) => sum + venture.total_profit_shared, 0);
  const totalReturns = myInvestments.reduce((sum, investment) => sum + investment.total_returns, 0);
  const totalActiveEngagements = myVentures.length + myInvestments.length;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">
            Your <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-lg text-text-muted">
            Manage your ventures and track your investments
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">RM {totalProfitShared.toLocaleString()}</div>
            <div className="text-text-muted">Total Profit Shared (as owner)</div>
          </div>
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <TrendingUp className="h-8 w-8 text-accent-green mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">RM {totalReturns.toLocaleString()}</div>
            <div className="text-text-muted">Total Profit Earned (as backer)</div>
          </div>
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <BarChart3 className="h-8 w-8 text-primary-gold mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">{totalActiveEngagements}</div>
            <div className="text-text-muted">Total Active Engagements</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Trust Level */}
          {userProfile && (
            <div className="lg:col-span-1">
              <TrustLevelIndicator
                trustLevel={userProfile.trust_level}
                successfulReports={userProfile.successful_reports}
                failedReports={userProfile.failed_reports}
                totalVentures={userProfile.total_ventures}
                maxFundingLimit={userProfile.max_funding_limit}
              />
            </div>
          )}

          {/* My Ventures */}
          <div className="lg:col-span-2 bg-card rounded-lg card-shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">My Ventures</h2>
              <Link
                href="/create"
                className="bg-primary hover:bg-accent-green text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Venture
              </Link>
            </div>

            <div className="space-y-4">
              {myVentures.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text-muted mb-4">You haven't created any ventures yet.</p>
                  <Link
                    href="/create"
                    className="bg-primary hover:bg-accent-green text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 inline-flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Venture
                  </Link>
                </div>
              ) : (
                myVentures.map((venture) => {
                  const lastReport = venture.profit_reports?.sort((a, b) => 
                    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                  )[0];
                  
                  return (
                    <div key={venture.id} className="border border-border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">{venture.title}</h3>
                          <p className="text-sm text-text-muted">
                            Status: <span className="font-medium text-primary-green capitalize">{venture.status}</span>
                          </p>
                        </div>
                        <Link href={`/venture/${venture.id}`} className="text-sm text-primary hover:underline">
                          View Details
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-sm text-text-muted">Funding Goal</p>
                          <p className="font-semibold">RM {venture.funding_goal.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-text-muted">Raised</p>
                          <p className="font-semibold">RM {venture.amount_raised.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-text-muted">Profit Share</p>
                          <p className="font-semibold">{venture.profit_share_percentage}%</p>
                        </div>
                        <div>
                          <p className="text-sm text-text-muted">Total Shared</p>
                          <p className="font-semibold">RM {venture.total_profit_shared.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-text-muted">Backers</p>
                          <p className="font-semibold">{venture.backers_count}</p>
                        </div>
                        <div>
                          <p className="text-sm text-text-muted">Duration</p>
                          <p className="font-semibold">{venture.duration_months} Months</p>
                        </div>
                      </div>

                      {/* Profit Reporting */}
                      {venture.status === 'fully_funded' && (
                        <div className="border-t border-border pt-4">
                          <ProfitReporting
                            ventureId={parseInt(venture.id)}
                            onProfitReported={(amount, verificationHash) => {
                              console.log('Profit reported:', amount, verificationHash);
                              // Refresh venture data
                              window.location.reload();
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* My Investments */}
        <div className="mt-8">
          <div className="bg-card rounded-lg card-shadow p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">My Investments</h2>

            <div className="space-y-4">
              {myInvestments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text-muted mb-4">You haven't made any investments yet.</p>
                  <Link
                    href="/"
                    className="bg-primary hover:bg-accent-green text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 inline-flex items-center"
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Explore Ventures
                  </Link>
                </div>
              ) : (
                myInvestments.map((investment) => (
                  <div key={investment.id} className="border border-border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{investment.ventures.title}</h3>
                        <p className="text-sm text-text-muted">
                          Status: <span className="font-medium text-primary-green capitalize">{investment.ventures.status}</span>
                        </p>
                      </div>
                      <Link href={`/venture/${investment.ventures.id}`} className="text-sm text-primary hover:underline">
                        View Details
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-sm text-text-muted">Amount Invested</p>
                        <p className="font-semibold">RM {(investment.amount / 100).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-text-muted">Total Returns</p>
                        <p className="font-semibold text-accent-green">RM {investment.total_returns.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-text-muted">ROI</p>
                        <p className="font-semibold text-primary-green">{investment.roi.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-text-muted">Profit Share</p>
                        <p className="font-semibold">{investment.ventures.profit_share_percentage}%</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}