'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Users, TrendingUp, Clock, Star } from 'lucide-react';

interface Venture {
  id: number;
  title: string;
  location: string;
  description: string;
  fundingGoal: number;
  raised: number;
  profitShare: number;
  duration: number;
  image: string;
  category: string;
  backers: number;
  featured: boolean;
}

interface VentureCardProps {
  venture: Venture;
}

export function VentureCard({ venture }: VentureCardProps) {
  const progressPercentage = (venture.raised / venture.fundingGoal) * 100;

  return (
    <Link href={`/venture/${venture.id}`}>
      <div className="bg-card rounded-lg card-shadow card-shadow-hover overflow-hidden border border-border hover:border-primary/20 transition-all duration-300">
        {/* Image */}
        <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary-gold/20">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl opacity-20">
              {venture.category === 'Food & Beverage' ? '🍽️' : 
               venture.category === 'Fashion' ? '👗' : 
               venture.category === 'Technology' ? '📱' : '💼'}
            </div>
          </div>
          {venture.featured && (
            <div className="absolute top-3 right-3 bg-primary-gold text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center">
              <Star className="h-3 w-3 mr-1" />
              Featured
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Header */}
          <div className="mb-3">
            <h3 className="text-lg font-semibold text-foreground mb-1 line-clamp-1">
              {venture.title}
            </h3>
            <div className="flex items-center text-text-muted text-sm">
              <MapPin className="h-4 w-4 mr-1" />
              {venture.location}
            </div>
          </div>

          {/* Description */}
          <p className="text-text-muted text-sm mb-4 line-clamp-2">
            {venture.description}
          </p>

          {/* Funding Progress */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-foreground">
                RM {venture.raised.toLocaleString()} raised
              </span>
              <span className="text-sm text-text-muted">
                {progressPercentage.toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-muted-green rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-primary to-accent-green h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              ></div>
            </div>
            <div className="text-xs text-text-muted mt-1">
              of RM {venture.fundingGoal.toLocaleString()} goal
            </div>
          </div>

          {/* Stats */}
          <div className="flex justify-between items-center text-sm text-text-muted mb-4">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {venture.backers} backers
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {venture.duration} months
            </div>
          </div>

          {/* Profit Share */}
          <div className="bg-muted-green/30 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-primary">
              {venture.profitShare}% Profit Share
            </div>
            <div className="text-xs text-text-muted">
              Shariah-compliant Mudarabah
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}