'use client';

import React from 'react';
import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Coins, Menu, X, Star } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const { connected } = useWallet();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="bg-gradient-to-r from-primary to-primary-gold p-2 rounded-lg">
              <Coins className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">
              SukukFi
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              href="/" 
              className="text-foreground hover:text-primary transition-colors duration-200"
            >
              Explore Ventures
            </Link>
            <Link 
              href="/create" 
              className="text-foreground hover:text-primary transition-colors duration-200"
            >
              Create Venture
            </Link>
            {connected && (
              <Link 
                href="/dashboard" 
                className="text-foreground hover:text-primary transition-colors duration-200"
              >
                My Dashboard
              </Link>
            )}
            <div className="flex items-center space-x-2">
              <Star className="h-4 w-4 text-primary-gold" />
              <span className="text-sm text-text-muted">Shariah Compliant</span>
            </div>
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            <WalletMultiButton className="!bg-primary hover:!bg-accent-green !text-white !rounded-lg !px-4 !py-2 !text-sm !font-medium" />
            
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-md text-foreground hover:text-primary hover:bg-muted-green"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-border">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link 
                href="/" 
                className="block px-3 py-2 text-foreground hover:text-primary hover:bg-muted-green rounded-md transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                Explore Ventures
              </Link>
              <Link 
                href="/create" 
                className="block px-3 py-2 text-foreground hover:text-primary hover:bg-muted-green rounded-md transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                Create Venture
              </Link>
              {connected && (
                <Link 
                  href="/dashboard" 
                  className="block px-3 py-2 text-foreground hover:text-primary hover:bg-muted-green rounded-md transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Dashboard
                </Link>
              )}
              <div className="flex items-center px-3 py-2 space-x-2">
                <Star className="h-4 w-4 text-primary-gold" />
                <span className="text-sm text-text-muted">Shariah Compliant</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
