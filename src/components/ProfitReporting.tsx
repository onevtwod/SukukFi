'use client';

import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Upload, FileText, AlertTriangle, CheckCircle, Camera } from 'lucide-react';

interface ProfitReportingProps {
  ventureId: number;
  onProfitReported: (amount: number, verificationHash: string) => void;
}

export function ProfitReporting({ ventureId, onProfitReported }: ProfitReportingProps) {
  const { connected, publicKey } = useWallet();
  const [profitAmount, setProfitAmount] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [bankStatement, setBankStatement] = useState<File | null>(null);
  const [receipts, setReceipts] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationStep, setVerificationStep] = useState<'amount' | 'upload' | 'review'>('amount');

  const handleBankStatementUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setBankStatement(file);
    } else {
      alert('Please upload a PDF bank statement');
    }
  };

  const handleReceiptUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => 
      file.type === 'image/jpeg' || 
      file.type === 'image/png' || 
      file.type === 'application/pdf'
    );
    
    if (validFiles.length !== files.length) {
      alert('Please upload only JPG, PNG, or PDF files');
      return;
    }
    
    setReceipts(prev => [...prev, ...validFiles].slice(0, 10)); // Max 10 receipts
  };

  const generateVerificationHash = async (): Promise<string> => {
    // In real implementation, this would create a hash of the uploaded documents
    // For now, we'll simulate with a simple hash
    const data = `${profitAmount}-${selectedMonth}-${Date.now()}`;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleSubmit = async () => {
    if (!connected || !publicKey) {
      alert('Please connect your wallet');
      return;
    }

    if (!profitAmount || !selectedMonth || !bankStatement) {
      alert('Please fill in all required fields and upload bank statement');
      return;
    }

    setIsSubmitting(true);
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('ventureId', ventureId.toString());
      formData.append('month', selectedMonth);
      formData.append('profitAmount', profitAmount);
      formData.append('ownerWallet', publicKey.toBase58());
      formData.append('bankStatement', bankStatement);
      
      // Add receipts if any
      receipts.forEach((receipt) => {
        formData.append('receipts', receipt);
      });

      // Submit profit report via API
      const response = await fetch('/api/profits/report', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit profit report');
      }

      onProfitReported(parseFloat(profitAmount), data.profitReport.verification_hash);
      
      // Reset form
      setProfitAmount('');
      setSelectedMonth('');
      setBankStatement(null);
      setReceipts([]);
      setVerificationStep('amount');
      
      alert('Profit reported successfully! Verification documents submitted for review.');
    } catch (error) {
      console.error('Error reporting profit:', error);
      alert(`Failed to report profit: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const months = [];
  for (let i = 0; i < 12; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }

  return (
    <div className="bg-card rounded-lg card-shadow p-6">
      <h3 className="text-xl font-semibold text-foreground mb-6">Report Monthly Profit</h3>
      
      {verificationStep === 'amount' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Select Month *
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Select month</option>
              {months.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Total Profit for {selectedMonth} (RM) *
            </label>
            <input
              type="number"
              value={profitAmount}
              onChange={(e) => setProfitAmount(e.target.value)}
              placeholder="Enter total profit amount"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              min="0"
              step="0.01"
            />
          </div>

          <button
            onClick={() => setVerificationStep('upload')}
            disabled={!profitAmount || !selectedMonth}
            className="w-full bg-primary hover:bg-accent-green disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold transition-colors duration-200"
          >
            Continue to Verification
          </button>
        </div>
      )}

      {verificationStep === 'upload' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-medium text-foreground">Upload Verification Documents</h4>
            <button
              onClick={() => setVerificationStep('amount')}
              className="text-primary hover:text-accent-green text-sm"
            >
              Back
            </button>
          </div>

          {/* Bank Statement Upload */}
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <FileText className="h-12 w-12 text-text-muted mx-auto mb-4" />
            <h5 className="font-medium text-foreground mb-2">Bank Statement</h5>
            <p className="text-sm text-text-muted mb-4">
              Upload your monthly bank statement (PDF only)
            </p>
            <input
              type="file"
              accept=".pdf"
              onChange={handleBankStatementUpload}
              className="hidden"
              id="bank-statement"
            />
            <label
              htmlFor="bank-statement"
              className="bg-primary hover:bg-accent-green text-white px-4 py-2 rounded-lg cursor-pointer transition-colors duration-200"
            >
              Choose File
            </label>
            {bankStatement && (
              <div className="mt-2 text-sm text-accent-green flex items-center justify-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                {bankStatement.name}
              </div>
            )}
          </div>

          {/* Receipts Upload */}
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <Camera className="h-12 w-12 text-text-muted mx-auto mb-4" />
            <h5 className="font-medium text-foreground mb-2">Business Receipts (Optional)</h5>
            <p className="text-sm text-text-muted mb-4">
              Upload up to 10 receipts for additional verification (JPG, PNG, PDF)
            </p>
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleReceiptUpload}
              className="hidden"
              id="receipts"
            />
            <label
              htmlFor="receipts"
              className="bg-primary-gold hover:bg-accent-gold text-white px-4 py-2 rounded-lg cursor-pointer transition-colors duration-200"
            >
              Choose Files
            </label>
            {receipts.length > 0 && (
              <div className="mt-2 text-sm text-accent-green flex items-center justify-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                {receipts.length} files uploaded
              </div>
            )}
          </div>

          <button
            onClick={() => setVerificationStep('review')}
            disabled={!bankStatement}
            className="w-full bg-primary hover:bg-accent-green disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold transition-colors duration-200"
          >
            Review & Submit
          </button>
        </div>
      )}

      {verificationStep === 'review' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-medium text-foreground">Review & Submit</h4>
            <button
              onClick={() => setVerificationStep('upload')}
              className="text-primary hover:text-accent-green text-sm"
            >
              Back
            </button>
          </div>

          <div className="bg-muted-green/20 rounded-lg p-4">
            <h5 className="font-medium text-foreground mb-2">Profit Report Summary</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Month:</span>
                <span className="font-medium">{selectedMonth}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Profit:</span>
                <span className="font-medium">RM {profitAmount}</span>
              </div>
              <div className="flex justify-between">
                <span>Bank Statement:</span>
                <span className="font-medium text-accent-green">✓ Uploaded</span>
              </div>
              <div className="flex justify-between">
                <span>Additional Receipts:</span>
                <span className="font-medium">{receipts.length} files</span>
              </div>
            </div>
          </div>

          <div className="bg-muted-gold/20 border border-primary-gold/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-primary-gold mt-0.5" />
              <div className="text-sm">
                <h6 className="font-medium text-primary-gold mb-1">Important Notice</h6>
                <p className="text-text-muted">
                  Your profit report will be reviewed by our verification team. 
                  False reporting may result in reduced trust level and funding limits.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-accent-green disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold transition-colors duration-200"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Profit Report'}
          </button>
        </div>
      )}
    </div>
  );
}
