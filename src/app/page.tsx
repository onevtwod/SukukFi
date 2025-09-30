'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Filter, MapPin, Users, TrendingUp, Star, Clock } from 'lucide-react';
import { VentureCard } from '@/components/VentureCard';

interface Venture {
  id: string;
  title: string;
  location: string;
  description: string;
  funding_goal: number;
  amount_raised: number;
  profit_share_percentage: number;
  duration_months: number;
  category: string;
  status: string;
  trust_level: number;
  created_at: string;
  backers_count?: number;
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch ventures from API
  useEffect(() => {
    const fetchVentures = async () => {
      try {
        const response = await fetch('/api/ventures?limit=50');
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch ventures');
        }
        
        setVentures(data.ventures || []);
      } catch (err) {
        console.error('Error fetching ventures:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch ventures');
      } finally {
        setLoading(false);
      }
    };

    fetchVentures();
  }, []);

  const filteredVentures = ventures.filter(venture => {
    const matchesSearch = venture.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         venture.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || venture.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate stats from real data
  const totalFundingRaised = ventures.reduce((sum, venture) => sum + venture.amount_raised, 0);
  const activeVentures = ventures.filter(v => v.status === 'active').length;
  const uniqueLocations = new Set(ventures.map(v => v.location.split(',')[0])).size;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary/10 via-muted-green/30 to-muted-gold/20 py-16">
        <div className="absolute inset-0 islamic-pattern"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Empower Malaysian{' '}
            <span className="gradient-text">Entrepreneurs</span>
          </h1>
          <p className="text-xl text-text-muted mb-8 max-w-3xl mx-auto">
            Support local businesses through Shariah-compliant profit-sharing agreements. 
            No interest, just shared prosperity.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/create"
              className="bg-primary hover:bg-accent-green text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              Start Your Venture
            </Link>
            <div className="flex items-center space-x-2 text-text-muted">
              <Star className="h-5 w-5 text-primary-gold" />
              <span>100% Shariah Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search ventures..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <Filter className="h-5 w-5 text-text-muted" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">All Categories</option>
              <option value="Food & Beverage">Food & Beverage</option>
              <option value="Fashion">Fashion</option>
              <option value="Technology">Technology</option>
              <option value="Services">Services</option>
            </select>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">
              {loading ? '...' : `RM ${(totalFundingRaised / 1000000).toFixed(1)}M+`}
            </div>
            <div className="text-text-muted">Total Funding Raised</div>
          </div>
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <Users className="h-8 w-8 text-primary-gold mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">
              {loading ? '...' : activeVentures}
            </div>
            <div className="text-text-muted">Active Ventures</div>
          </div>
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <MapPin className="h-8 w-8 text-accent-green mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">
              {loading ? '...' : uniqueLocations}
            </div>
            <div className="text-text-muted">Cities Covered</div>
          </div>
          <div className="bg-card p-6 rounded-lg card-shadow text-center">
            <Star className="h-8 w-8 text-accent-gold mx-auto mb-2" />
            <div className="text-2xl font-bold text-foreground">98%</div>
            <div className="text-text-muted">Success Rate</div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <div className="text-red-800">
              <strong>Error loading ventures:</strong> {error}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-muted">Loading ventures...</p>
          </div>
        )}

        {/* Featured Ventures */}
        {!loading && !error && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Featured Ventures</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVentures.filter(v => v.trust_level >= 2).slice(0, 3).map((venture) => (
                <VentureCard key={venture.id} venture={{
                  id: parseInt(venture.id),
                  title: venture.title,
                  location: venture.location,
                  description: venture.description,
                  fundingGoal: venture.funding_goal,
                  raised: venture.amount_raised,
                  profitShare: venture.profit_share_percentage,
                  duration: venture.duration_months,
                  image: "/api/placeholder/400/300",
                  category: venture.category,
                  backers: venture.backers_count || 0,
                  featured: venture.trust_level >= 2,
                }} />
              ))}
            </div>
          </div>
        )}

        {/* All Ventures */}
        {!loading && !error && (
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">All Ventures</h2>
            {filteredVentures.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-text-muted">No ventures found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVentures.map((venture) => (
                  <VentureCard key={venture.id} venture={{
                    id: parseInt(venture.id),
                    title: venture.title,
                    location: venture.location,
                    description: venture.description,
                    fundingGoal: venture.funding_goal,
                    raised: venture.amount_raised,
                    profitShare: venture.profit_share_percentage,
                    duration: venture.duration_months,
                    image: "/api/placeholder/400/300",
                    category: venture.category,
                    backers: venture.backers_count || 0,
                    featured: venture.trust_level >= 2,
                  }} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
