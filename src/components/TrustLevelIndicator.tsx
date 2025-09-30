'use client';

import React from 'react';
import { Star, TrendingUp, Shield, AlertTriangle } from 'lucide-react';

interface TrustLevelIndicatorProps {
  trustLevel: number;
  successfulReports: number;
  failedReports: number;
  totalVentures: number;
  maxFundingLimit: number;
}

export function TrustLevelIndicator({
  trustLevel,
  successfulReports,
  failedReports,
  totalVentures,
  maxFundingLimit
}: TrustLevelIndicatorProps) {
  const getTrustLevelInfo = (level: number) => {
    switch (level) {
      case 0:
        return {
          name: 'New User',
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          icon: AlertTriangle,
          description: 'Starting your journey',
          maxFunding: 500
        };
      case 1:
        return {
          name: 'Basic Trust',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          icon: Star,
          description: 'Building reputation',
          maxFunding: 1000
        };
      case 2:
        return {
          name: 'Good Trust',
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          icon: TrendingUp,
          description: 'Proven track record',
          maxFunding: 2000
        };
      case 3:
        return {
          name: 'High Trust',
          color: 'text-primary',
          bgColor: 'bg-primary/10',
          icon: Shield,
          description: 'Reliable partner',
          maxFunding: 3000
        };
      case 4:
        return {
          name: 'Maximum Trust',
          color: 'text-accent-green',
          bgColor: 'bg-accent-green/10',
          icon: Shield,
          description: 'Trusted community member',
          maxFunding: 5000
        };
      default:
        return {
          name: 'New User',
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          icon: AlertTriangle,
          description: 'Starting your journey',
          maxFunding: 500
        };
    }
  };

  const trustInfo = getTrustLevelInfo(trustLevel);
  const Icon = trustInfo.icon;

  const getNextLevelProgress = () => {
    if (trustLevel >= 4) return 100;
    
    const reportsNeeded = (trustLevel + 1) * 3;
    const currentReports = successfulReports;
    return Math.min(100, (currentReports / reportsNeeded) * 100);
  };

  const getNextLevelRequirements = () => {
    if (trustLevel >= 4) return null;
    
    const reportsNeeded = (trustLevel + 1) * 3;
    const remaining = reportsNeeded - successfulReports;
    
    return {
      reportsNeeded: remaining,
      nextLevel: trustLevel + 1,
      nextMaxFunding: getTrustLevelInfo(trustLevel + 1).maxFunding
    };
  };

  const nextLevelInfo = getNextLevelRequirements();

  return (
    <div className="bg-card rounded-lg card-shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Trust Level</h3>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${trustInfo.bgColor}`}>
          <Icon className={`h-4 w-4 ${trustInfo.color}`} />
          <span className={`text-sm font-medium ${trustInfo.color}`}>
            Level {trustLevel}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <h4 className={`font-semibold ${trustInfo.color} mb-1`}>
          {trustInfo.name}
        </h4>
        <p className="text-sm text-text-muted mb-3">
          {trustInfo.description}
        </p>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-accent-green">
              {successfulReports}
            </div>
            <div className="text-xs text-text-muted">Successful Reports</div>
          </div>
          <div>
            <div className="text-lg font-bold text-red-500">
              {failedReports}
            </div>
            <div className="text-xs text-text-muted">Failed Reports</div>
          </div>
          <div>
            <div className="text-lg font-bold text-primary">
              {totalVentures}
            </div>
            <div className="text-xs text-text-muted">Total Ventures</div>
          </div>
        </div>
      </div>

      {/* Current Funding Limit */}
      <div className="mb-6">
        <h5 className="font-medium text-foreground mb-2">Current Funding Limit</h5>
        <div className="bg-muted-green/20 rounded-lg p-3">
          <div className="text-2xl font-bold text-primary mb-1">
            RM {maxFundingLimit.toLocaleString()}
          </div>
          <div className="text-sm text-text-muted">
            Maximum funding per venture
          </div>
        </div>
      </div>

      {/* Progress to Next Level */}
      {nextLevelInfo && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h5 className="font-medium text-foreground">Progress to Level {nextLevelInfo.nextLevel}</h5>
            <span className="text-sm text-text-muted">
              {getNextLevelProgress().toFixed(0)}%
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
            <div
              className="bg-gradient-to-r from-primary to-accent-green h-2 rounded-full transition-all duration-300"
              style={{ width: `${getNextLevelProgress()}%` }}
            ></div>
          </div>
          
          <div className="text-sm text-text-muted">
            {nextLevelInfo.reportsNeeded > 0 ? (
              <>
                {nextLevelInfo.reportsNeeded} more successful reports needed to reach Level {nextLevelInfo.nextLevel}
                <br />
                <span className="text-primary font-medium">
                  Next level funding limit: RM {nextLevelInfo.nextMaxFunding.toLocaleString()}
                </span>
              </>
            ) : (
              <span className="text-accent-green font-medium">
                Ready to advance to Level {nextLevelInfo.nextLevel}!
              </span>
            )}
          </div>
        </div>
      )}

      {/* Trust Building Tips */}
      <div className="bg-muted-green/20 border border-primary/30 rounded-lg p-4">
        <h6 className="font-medium text-primary mb-2">How to Build Trust</h6>
        <ul className="text-sm text-text-muted space-y-1">
          <li>• Report profits accurately and on time</li>
          <li>• Upload clear bank statements and receipts</li>
          <li>• Maintain consistent business performance</li>
          <li>• Respond promptly to backer inquiries</li>
          <li>• Complete ventures successfully</li>
        </ul>
      </div>
    </div>
  );
}
