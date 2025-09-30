'use client';

import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Flag, AlertTriangle, Upload, Send } from 'lucide-react';

interface FlagSuspiciousActivityProps {
  ventureId: number;
  ventureTitle: string;
  onFlagSubmitted: (reason: string, evidenceHash: string) => void;
}

export function FlagSuspiciousActivity({ 
  ventureId, 
  ventureTitle, 
  onFlagSubmitted 
}: FlagSuspiciousActivityProps) {
  const { connected, publicKey } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [evidence, setEvidence] = useState<File | null>(null);
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const flagReasons = [
    'Suspicious profit reporting',
    'Inconsistent financial data',
    'Fake business documentation',
    'Unresponsive to inquiries',
    'Violation of terms',
    'Other'
  ];

  const handleEvidenceUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setEvidence(file);
    }
  };

  const generateEvidenceHash = async (): Promise<string> => {
    if (evidence) {
      // In real implementation, this would create a hash of the uploaded file
      const data = `${ventureId}-${selectedReason}-${evidence.name}-${Date.now()}`;
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return '';
  };

  const handleSubmit = async () => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet to flag suspicious activity');
      return;
    }

    if (!selectedReason) {
      alert('Please select a reason for flagging');
      return;
    }

    if (selectedReason === 'Other' && !customReason.trim()) {
      alert('Please provide details for "Other" reason');
      return;
    }

    setIsSubmitting(true);
    try {
      const reason = selectedReason === 'Other' ? customReason : selectedReason;
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('ventureId', ventureId.toString());
      formData.append('reporterWallet', publicKey.toBase58());
      formData.append('reason', reason);
      
      // Add evidence file if provided
      if (evidence) {
        formData.append('evidence', evidence);
      }

      // Submit flag via API
      const response = await fetch('/api/flags', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit flag');
      }
      
      onFlagSubmitted(reason, data.flag.evidence_hash || '');
      
      // Reset form
      setSelectedReason('');
      setCustomReason('');
      setEvidence(null);
      setAdditionalDetails('');
      setIsOpen(false);
      
      alert('Suspicious activity flagged successfully. Our team will review your report.');
    } catch (error) {
      alert('Failed to submit flag. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-2 text-red-500 hover:text-red-600 transition-colors duration-200"
      >
        <Flag className="h-4 w-4" />
        <span className="text-sm font-medium">Flag Suspicious Activity</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg card-shadow max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground">Flag Suspicious Activity</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-text-muted hover:text-foreground"
            >
              ✕
            </button>
          </div>

          <div className="mb-4">
            <h4 className="font-medium text-foreground mb-2">Venture:</h4>
            <p className="text-sm text-text-muted">{ventureTitle}</p>
          </div>

          <div className="space-y-6">
            {/* Reason Selection */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Reason for Flagging *
              </label>
              <div className="space-y-2">
                {flagReasons.map((reason) => (
                  <label key={reason} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="reason"
                      value={reason}
                      checked={selectedReason === reason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-foreground">{reason}</span>
                  </label>
                ))}
              </div>
              
              {selectedReason === 'Other' && (
                <input
                  type="text"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Please specify the reason"
                  className="w-full mt-3 px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              )}
            </div>

            {/* Evidence Upload */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Evidence (Optional)
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
                <Upload className="h-8 w-8 text-text-muted mx-auto mb-2" />
                <p className="text-sm text-text-muted mb-2">
                  Upload screenshots, documents, or other evidence
                </p>
                <input
                  type="file"
                  onChange={handleEvidenceUpload}
                  accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                  className="hidden"
                  id="evidence-upload"
                />
                <label
                  htmlFor="evidence-upload"
                  className="bg-primary hover:bg-accent-green text-white px-4 py-2 rounded-lg cursor-pointer transition-colors duration-200 text-sm"
                >
                  Choose File
                </label>
                {evidence && (
                  <div className="mt-2 text-sm text-accent-green flex items-center justify-center">
                    ✓ {evidence.name}
                  </div>
                )}
              </div>
            </div>

            {/* Additional Details */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Additional Details
              </label>
              <textarea
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                placeholder="Provide any additional context or details..."
                rows={3}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {/* Warning Notice */}
            <div className="bg-muted-gold/20 border border-primary-gold/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-primary-gold mt-0.5" />
                <div className="text-sm">
                  <h6 className="font-medium text-primary-gold mb-1">Important Notice</h6>
                  <p className="text-text-muted">
                    False flagging may result in account restrictions. 
                    Only flag genuine suspicious activity.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex space-x-3">
              <button
                onClick={() => setIsOpen(false)}
                className="flex-1 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !selectedReason}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Flag
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
