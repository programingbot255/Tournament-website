/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile, Transaction, PlanType, TransactionStatus, DepositRequest } from './types';
import { DEFAULT_TRANSACTIONS, DEFAULT_DEPOSIT_REQUESTS } from './data';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import AddBalanceModal from './components/AddBalanceModal';
import AdminDashboard from './components/AdminDashboard';
import { Activity, ShieldCheck, Terminal, Heart, ShieldAlert } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>(DEFAULT_TRANSACTIONS);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>(DEFAULT_DEPOSIT_REQUESTS);
  const [isTopupOpen, setIsTopupOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showNetworkLog, setShowNetworkLog] = useState(true);

  // Handle Auth submission
  const handleAuthSuccess = (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
  };

  // Handle Logout
  const handleLogout = () => {
    setUser(null);
    setIsTopupOpen(false);
    setIsAdminMode(false);
  };

  // Upgrades profile credits and status from active user modal topups
  const handlePaymentSuccess = (
    addedCredits: number,
    upgradedToPremium: boolean,
    amountPaid: number,
    method: string
  ) => {
    if (!user) return;

    // Create a new synced record matching standard SQL logs format from schema.sql
    const randomHex = Math.random().toString(16).substr(2, 10).toUpperCase();
    const newTxn: Transaction = {
      id: `TXN_${randomHex}`,
      amount: amountPaid,
      credits: addedCredits,
      currency: 'USD',
      payment_method: method === 'stripe_card' ? 'Stripe Card Secure' : 'PayPal Secure API',
      status: TransactionStatus.COMPLETED,
      created_at: new Date().toISOString().replace('T', ' ').substr(0, 19)
    };

    // Update state lists
    setTransactions((prev) => [newTxn, ...prev]);

    const updatedUser: UserProfile = {
      ...user,
      balance: user.balance + addedCredits,
      plan: upgradedToPremium ? PlanType.PREMIUM : user.plan,
      premium_until: upgradedToPremium 
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').substr(0, 19)
        : user.premium_until
    };

    setUser(updatedUser);
    setIsTopupOpen(false);
  };

  // Admin approvals: verifies manual bank transfers / crypto deposits
  const handleApproveDepositRequest = (id: string) => {
    setDepositRequests((prevRequests) => 
      prevRequests.map((req) => {
        if (req.id !== id) return req;
        
        // Return approved status
        const updatedReq: DepositRequest = { ...req, status: 'approved' };
        
        // If this request matches the logged in user, adjust current session in real-time!
        if (user && (req.username.toLowerCase() === user.username.toLowerCase() || req.userEmail.toLowerCase() === user.email.toLowerCase())) {
          const isEligiblePremium = req.amount >= 24.99;
          
          setUser(prevUser => {
            if (!prevUser) return null;
            return {
              ...prevUser,
              balance: prevUser.balance + req.credits,
              plan: isEligiblePremium ? PlanType.PREMIUM : prevUser.plan,
              premium_until: isEligiblePremium 
                ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').substr(0, 19)
                : prevUser.premium_until
            };
          });

          // Also write transactional log audit for user view
          const newTxn: Transaction = {
            id: `TXN_AUDIT_${req.id.replace('REQ_', '')}`,
            amount: req.amount,
            credits: req.credits,
            currency: 'USD',
            payment_method: req.paymentMethod,
            status: TransactionStatus.COMPLETED,
            created_at: new Date().toISOString().replace('T', ' ').substr(0, 19)
          };
          setTransactions((prev) => [newTxn, ...prev]);
        }

        return updatedReq;
      })
    );
  };

  // Admin declination
  const handleDeclineDepositRequest = (id: string) => {
    setDepositRequests((prevRequests) => 
      prevRequests.map((req) => {
        if (req.id !== id) return req;
        
        const updatedReq: DepositRequest = { ...req, status: 'declined' };
        
        // If it was the logged in user, write declined attempt inside their logs
        if (user && (req.username.toLowerCase() === user.username.toLowerCase() || req.userEmail.toLowerCase() === user.email.toLowerCase())) {
          const newTxn: Transaction = {
            id: `TXN_DECLINED_${req.id.replace('REQ_', '')}`,
            amount: req.amount,
            credits: req.credits,
            currency: 'USD',
            payment_method: req.paymentMethod,
            status: TransactionStatus.DECLINED,
            created_at: new Date().toISOString().replace('T', ' ').substr(0, 19)
          };
          setTransactions((prev) => [newTxn, ...prev]);
        }

        return updatedReq;
      })
    );
  };

  return (
    <div id="nexus-app-root" className="min-h-screen bg-gaming-bg text-slate-100 font-sans relative overflow-hidden tech-grid scanline flex flex-col justify-between selection:bg-neon-cyan/30">
      
      {/* Universal Floating Tech Frame elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        {/* Subtle radial ambient cyan/purple spot glows */}
        <div className="absolute -top-36 left-1/4 w-[600px] h-[600px] rounded-full bg-neon-cyan/[0.03] blur-[150px]"></div>
        <div className="absolute -bottom-36 right-1/4 w-[600px] h-[600px] rounded-full bg-neon-purple/[0.04] blur-[150px]"></div>
      </div>

      {/* Main Container */}
      <div className="w-full grow flex flex-col justify-center relative z-10">
        
        {/* Unauthenticated Mode: Cyber Launcher login shell */}
        {!user ? (
          <AuthScreen onAuthSuccess={handleAuthSuccess} />
        ) : (
          /* Authenticated Mode: Router for Admin Space vs User Command Center */
          <div className="py-6">
            {isAdminMode ? (
              <AdminDashboard 
                requests={depositRequests}
                currentUser={user}
                onApproveRequest={handleApproveDepositRequest}
                onDeclineRequest={handleDeclineDepositRequest}
                onExit={() => setIsAdminMode(false)}
              />
            ) : (
              <Dashboard 
                user={user}
                transactions={transactions}
                onLogout={handleLogout}
                onOpenTopup={() => setIsTopupOpen(true)}
                onUpdateUser={setUser}
              />
            )}
          </div>
        )}

      </div>

      {/* Topup flow overlay */}
      {isTopupOpen && user && (
        <AddBalanceModal 
          user={user}
          onClose={() => setIsTopupOpen(false)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Bottom status and integrity metrics banner */}
      <footer id="app-system-footer" className="bg-black/80 border-t border-gaming-border py-4 px-6 relative z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[10px] text-slate-500">
          
          <div className="flex items-center gap-4 flex-wrap justify-center">
            {/* Status indicators */}
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#39ff14] animate-pulse"></span>
              <span className="text-slate-400">NEXUS SECURE CORE ONLINE</span>
            </div>
            
            <div className="hidden sm:inline-flex items-center gap-1.5 text-slate-600">
              <span>|</span>
              <Activity className="w-3.5 h-3.5 text-neon-cyan" />
              <span>PHP/MYSQL PERSISTENCE STREAMS</span>
            </div>

            {/* Live Interactive Administrative Workspace bypass anchor */}
            {user && (
              <div className="flex items-center gap-1.5">
                <span className="text-slate-600">|</span>
                <button
                  id="footer-admin-mode-toggle"
                  type="button"
                  onClick={() => setIsAdminMode(!isAdminMode)}
                  className="inline-flex items-center gap-1 text-neon-purple hover:text-purple-300 font-bold tracking-widest uppercase transition-all cursor-pointer bg-neon-purple/10 px-2 py-0.5 rounded border border-neon-purple/20 hover:scale-105"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  {isAdminMode ? 'Back to Operative HUD' : 'Login Admin Workspace'}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-neon-green" />
            <span>ENCRYPTED SANDBOX PROTOCOL (ACTIVE)</span>
          </div>
          
        </div>
      </footer>

    </div>
  );
}

