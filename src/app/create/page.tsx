'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { ArrowLeft, Upload, Star, MapPin, DollarSign, Percent, Clock, Shield } from 'lucide-react';
import Link from 'next/link';

interface UserProfile {
  trust_level: number;
  successful_reports: number;
  failed_reports: number;
  total_ventures: number;
  max_funding_limit: number;
}

export default function CreateVenture() {
  const { connected, publicKey } = useWallet();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    businessName: '',
    category: '',
    location: '',
    description: '',
    fullStory: '',
    fundingGoal: '',
    profitShare: '',
    duration: '',
    imageFile: null as File | null,
    videoFile: null as File | null,
  });

  const categories = [
    'Food & Beverage',
    'Fashion',
    'Technology',
    'Services',
    'Education',
    'Agriculture',
    'Retail',
    'Manufacturing',
    'Other'
  ];

  // Fetch user profile when wallet connects
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!connected || !publicKey) {
        setUserProfile(null);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`/api/user/profile?walletAddress=${publicKey.toBase58()}`);
        const data = await response.json();
        
        if (response.ok) {
          setUserProfile(data.profile);
        } else {
          console.error('Failed to fetch user profile:', data.error);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [connected, publicKey]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files.length > 0) {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected || !publicKey) {
      alert('Please connect your wallet to create a venture.');
      return;
    }
    
    if (!userProfile) {
      alert('Please wait while we load your profile information.');
      return;
    }

    // Validate funding goal against trust level
    const fundingGoal = parseFloat(formData.fundingGoal);
    if (fundingGoal > userProfile.max_funding_limit) {
      alert(`Funding goal exceeds your trust level limit of RM ${userProfile.max_funding_limit.toLocaleString()}`);
      return;
    }

    setIsSubmitting(true);
    try {
      // Create venture via API
      const response = await fetch('/api/ventures', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress: publicKey.toBase58(),
          title: formData.businessName,
          description: formData.description,
          longDescription: formData.fullStory,
          category: formData.category,
          location: formData.location,
          fundingGoal: Math.round(fundingGoal * 100), // Convert to cents
          profitSharePercentage: parseInt(formData.profitShare),
          durationMonths: parseInt(formData.duration),
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create venture');
      }

      alert('Venture proposal submitted successfully!');
      
      // Reset form
      setFormData({
        businessName: '',
        category: '',
        location: '',
        description: '',
        fullStory: '',
        fundingGoal: '',
        profitShare: '',
        duration: '',
        imageFile: null,
        videoFile: null,
      });
      
      // Redirect to venture page
      window.location.href = `/venture/${data.venture.id}`;
    } catch (error) {
      console.error('Failed to submit venture:', error);
      alert(`Failed to submit venture: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center text-text-muted hover:text-primary transition-colors mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">
            Create Your <span className="gradient-text">Venture</span>
          </h1>
          <p className="text-lg text-text-muted">
            Start your Shariah-compliant funding campaign and connect with backers worldwide
          </p>
        </div>

        {!connected && (
          <div className="bg-muted-gold/20 border border-primary-gold/30 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-center space-x-2 text-primary-gold">
              <Star className="h-5 w-5" />
              <span className="font-medium">Please connect your wallet to create a venture</span>
            </div>
          </div>
        )}

        {/* Trust Level Info */}
        {connected && userProfile && (
          <div className="bg-muted-green/20 border border-primary/30 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Shield className="h-6 w-6 text-primary" />
                <div>
                  <h3 className="font-semibold text-primary">Your Trust Level: {userProfile.trust_level}</h3>
                  <p className="text-sm text-text-muted">
                    {userProfile.trust_level === 0 && 'New User - Building trust through consistent reporting'}
                    {userProfile.trust_level === 1 && 'Basic Trust - Some successful reports'}
                    {userProfile.trust_level === 2 && 'Good Trust - Proven track record, reliable'}
                    {userProfile.trust_level === 3 && 'High Trust - Consistent performance, highly reliable'}
                    {userProfile.trust_level === 4 && 'Maximum Trust - Exceptional history, top tier'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary">RM {userProfile.max_funding_limit.toLocaleString()}</div>
                <div className="text-xs text-text-muted">Max Funding Limit</div>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-muted">Loading your profile...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-card rounded-lg card-shadow p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">Basic Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="businessName" className="block text-sm font-medium text-foreground mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., Ahmad's Nasi Lemak Stall"
                  disabled={!connected}
                />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-foreground mb-2">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  disabled={!connected}
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="location" className="block text-sm font-medium text-foreground mb-2">
                Location *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-muted" />
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., Kuala Lumpur, Malaysia"
                  disabled={!connected}
                />
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">
                Short Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={3}
                maxLength={200}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="A brief summary of your business and funding need (max 200 characters)"
                disabled={!connected}
              ></textarea>
              <p className="text-xs text-text-muted text-right">{formData.description.length}/200</p>
            </div>

            <div className="mt-6">
              <label htmlFor="fullStory" className="block text-sm font-medium text-foreground mb-2">
                Full Business Story *
              </label>
              <textarea
                id="fullStory"
                name="fullStory"
                value={formData.fullStory}
                onChange={handleInputChange}
                required
                rows={6}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Tell us more about your business, your vision, and how the funds will be used."
                disabled={!connected}
              ></textarea>
            </div>
          </div>

          {/* Funding Details */}
          <div className="bg-card rounded-lg card-shadow p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">Funding Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="fundingGoal" className="block text-sm font-medium text-foreground mb-2">
                  Funding Amount Needed (RM) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-muted" />
                  <input
                    type="number"
                    name="fundingGoal"
                    value={formData.fundingGoal}
                    onChange={handleInputChange}
                    required
                    min="100"
                    max={userProfile?.max_funding_limit || 500}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="500"
                    disabled={!connected}
                  />
                </div>
                <div className="text-xs text-text-muted mt-1">
                  Minimum RM 100, Maximum RM {userProfile?.max_funding_limit.toLocaleString() || '500'} (based on your trust level)
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Profit Share (%) *
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-muted" />
                  <input
                    type="number"
                    name="profitShare"
                    value={formData.profitShare}
                    onChange={handleInputChange}
                    required
                    min="5"
                    max="30"
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="15"
                    disabled={!connected}
                  />
                </div>
                <p className="text-xs text-text-muted mt-1">
                  Percentage of profit you will share with backers (e.g., 15% of monthly profit)
                </p>
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="duration" className="block text-sm font-medium text-foreground mb-2">
                Agreement Duration (Months) *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-muted" />
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  required
                  min="3"
                  max="24"
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="6"
                  disabled={!connected}
                />
              </div>
              <p className="text-xs text-text-muted mt-1">
                Duration of the profit-sharing agreement (e.g., 6 months)
              </p>
            </div>
          </div>

          {/* Media Upload */}
          <div className="bg-card rounded-lg card-shadow p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">Media (Optional)</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="imageFile" className="block text-sm font-medium text-foreground mb-2">
                  Business Image
                </label>
                <div className="flex items-center justify-center w-full">
                  <label
                    htmlFor="imageFile"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer bg-muted-green/10 hover:bg-muted-green/20 transition-colors"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-3 text-text-muted" />
                      <p className="mb-2 text-sm text-text-muted">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-text-muted">PNG, JPG (MAX. 5MB)</p>
                    </div>
                    <input
                      id="imageFile"
                      name="imageFile"
                      type="file"
                      className="hidden"
                      accept="image/png, image/jpeg"
                      onChange={handleFileChange}
                      disabled={!connected}
                    />
                  </label>
                </div>
                {formData.imageFile && (
                  <p className="text-sm text-text-muted mt-2">Selected: {formData.imageFile.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="videoFile" className="block text-sm font-medium text-foreground mb-2">
                  Short Video (Optional)
                </label>
                <div className="flex items-center justify-center w-full">
                  <label
                    htmlFor="videoFile"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer bg-muted-green/10 hover:bg-muted-green/20 transition-colors"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-3 text-text-muted" />
                      <p className="mb-2 text-sm text-text-muted">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-text-muted">MP4 (MAX. 20MB)</p>
                    </div>
                    <input
                      id="videoFile"
                      name="videoFile"
                      type="file"
                      className="hidden"
                      accept="video/mp4"
                      onChange={handleFileChange}
                      disabled={!connected}
                    />
                  </label>
                </div>
                {formData.videoFile && (
                  <p className="text-sm text-text-muted mt-2">Selected: {formData.videoFile.name}</p>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-primary hover:bg-accent-green text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!connected || isSubmitting || !userProfile}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Venture Proposal'}
          </button>
        </form>
      </div>
    </div>
  );
}