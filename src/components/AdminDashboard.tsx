import React, { useState } from 'react';
import { 
  ShieldAlert, Check, X, Search, Coins, TrendingUp, 
  Terminal, ShieldCheck, Filter, UserCheck, Trash2, 
  ChevronRight, RefreshCw, AlertTriangle
} from 'lucide-react';
import { DepositRequest, PlanType, UserProfile } from '../types';

interface AdminDashboardProps {
  requests: DepositRequest[];
  onApproveRequest: (id: string) => void;
  onDeclineRequest: (id: string) => void;
  onExit: () => void;
  currentUser: UserProfile;
}

export default function AdminDashboard({ 
  requests, 
  onApproveRequest, 
  onDeclineRequest, 
  onExit,
  currentUser
}: AdminDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'declined'>('all');
  const [selectedRequest, setSelectedRequest] = useState<DepositRequest | null>(null);
  const [sqlQueryLogs, setSqlQueryLogs] = useState<string[]>([
    '// Admin Space established. Securing connection state...',
    '// Bound on root regional database node login_payment_system_prod.'
  ]);

  // Handle Search and Status Filter logic
  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && req.status === filterStatus;
  });

  // Calculate high level metrics
  const totalPendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedTotalUSD = requests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + r.amount, 0);
  const issuedCredits = requests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + r.credits, 0);

  const triggerLog = (queryBlock: string[]) => {
    setSqlQueryLogs(prev => [
      `[${new Date().toLocaleTimeString()}] -- OPERATOR ADMIN_SESSION_${currentUser.id}`,
      ...queryBlock,
      '// ----------------------------------------------------',
      ...prev
    ].slice(0, 30));
  };

  const handleApprove = (req: DepositRequest) => {
    const isPremiumUpgradeEligible = req.amount >= 24.99;
    
    // Simulate query sequence matching original database/schema
    const queryBlock = [
      'START TRANSACTION;',
      `SELECT balance, plan FROM users WHERE id = ${req.userId} FOR UPDATE;`,
      `UPDATE deposit_requests SET status = 'approved', raw_response = '{"reviewed_at":"${new Date().toISOString()}"}' WHERE id = '${req.id}';`,
      `UPDATE users SET balance = balance + ${req.credits}${isPremiumUpgradeEligible ? ', plan = "premium", premium_until = DATE_ADD(NOW(), INTERVAL 30 DAY)' : ''} WHERE id = ${req.userId};`,
      'COMMIT; -- TRANSACTION COMMITTED SAFELY (balance updated)'
    ];
    
    triggerLog(queryBlock);
    onApproveRequest(req.id);
    
    if (selectedRequest?.id === req.id) {
      setSelectedRequest({ ...req, status: 'approved' });
    }
  };

  const handleDecline = (req: DepositRequest) => {
    const queryBlock = [
      'START TRANSACTION;',
      `UPDATE deposit_requests SET status = 'declined', reason_log = 'Operator review fail' WHERE id = '${req.id}';`,
      'COMMIT; -- TRANSACTION ABORT SAFELY (no user balance altered)'
    ];
    
    triggerLog(queryBlock);
    onDeclineRequest(req.id);
    
    if (selectedRequest?.id === req.id) {
      setSelectedRequest({ ...req, status: 'declined' });
    }
  };

  return (
    <div id="admin-workspace-grid" className="w-full max-w-7xl mx-auto px-4 py-6 text-left relative z-10 space-y-6">
      
      {/* 1. Header with exit triggers */}
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-xl bg-gaming-card/90 border border-neon-purple/40 box-glow-purple backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-neon-purple/15 border border-neon-purple/40 animate-pulse">
            <ShieldAlert className="w-6 h-6 text-neon-purple" />
          </div>
          <div>
            <h1 className="font-display font-black text-lg md:text-xl text-slate-100 uppercase tracking-widest flex items-center gap-2">
              Vanguard <span className="text-neon-purple glow-purple">Admin Command</span>
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              ROLE: SENIOR VERIFIER // USER ID: #{currentUser.id}
            </p>
          </div>
        </div>

        <button
          id="exit-admin-btn"
          onClick={onExit}
          className="px-5 py-2 bg-black/60 border border-neon-purple/50 text-neon-purple hover:bg-neon-purple hover:text-black font-display font-semibold transition-all duration-200 text-xs rounded-lg tracking-wider uppercase cursor-pointer"
        >
          Exit Admin Workspace
        </button>
      </header>

      {/* 2. Top-tier key data stats block */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Pending Card */}
        <div className="p-4 bg-gaming-card border border-gaming-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-neon-purple/10 border border-neon-purple/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-neon-purple" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest leading-none">PENDING VERIFICATION</p>
            <p className="text-2xl font-display font-black text-slate-100 italic leading-none mt-2">
              {totalPendingCount} <span className="text-xs text-neon-purple">REQUESTS</span>
            </p>
          </div>
        </div>

        {/* Approved USD Card */}
        <div className="p-4 bg-gaming-card border border-gaming-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-neon-green/10 border border-neon-green/20 rounded-lg">
            <TrendingUp className="w-5 h-5 text-neon-green" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest leading-none">TOTAL VERIFIED DEPOSITS</p>
            <p className="text-2xl font-display font-black text-neon-green glow-green italic leading-none mt-2">
              ${approvedTotalUSD.toFixed(2)} <span className="text-xs text-slate-400">USD</span>
            </p>
          </div>
        </div>

        {/* Issued Credits Card */}
        <div className="p-4 bg-gaming-card border border-gaming-border rounded-xl flex items-center gap-4">
          <div className="p-3 bg-neon-cyan/10 border border-neon-cyan/20 rounded-lg">
            <Coins className="w-5 h-5 text-neon-cyan" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest leading-none">ISSUED GAME TOKENS</p>
            <p className="text-2xl font-display font-black text-slate-100 italic leading-none mt-2">
              {issuedCredits.toLocaleString()} <span className="text-xs text-neon-cyan">CR</span>
            </p>
          </div>
        </div>
      </section>

      {/* 3. Main Split View: Queue (Left) & Terminal details (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COMPONENT: Deposit Queue Table (8 cols) */}
        <section className="lg:col-span-8 bg-gaming-card/90 border border-gaming-border rounded-xl overflow-hidden">
          
          {/* Filters Row */}
          <div className="p-4 bg-black/40 border-b border-gaming-border/80 flex flex-col sm:flex-row gap-3 items-center justify-between">
            
            {/* Filter buttons */}
            <div className="flex gap-1 bg-black/30 p-0.5 rounded-lg border border-gaming-border text-xs">
              {(['all', 'pending', 'approved', 'declined'] as const).map((stat) => (
                <button
                  key={stat}
                  id={`admin-filter-btn-${stat}`}
                  onClick={() => setFilterStatus(stat)}
                  className={`px-3 py-1.5 font-mono text-[10px] uppercase rounded-md tracking-wider transition-all cursor-pointer ${
                    filterStatus === stat
                      ? 'bg-neon-purple text-black font-semibold shadow-inner'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {stat}
                </button>
              ))}
            </div>

            {/* Live inputs */}
            <div className="relative w-full sm:w-64">
              <input
                id="admin-search-input"
                type="text"
                placeholder="Search username, ref, id..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/40 border border-gaming-border rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-neon-purple font-mono"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>

          </div>

          {/* Queue Rows */}
          {filteredRequests.length === 0 ? (
            <div id="admin-empty-manifest" className="py-12 text-center font-mono text-slate-500 text-xs">
              No deposit requests matching credentials found. Change filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table id="deposit-requests-table" className="w-full font-mono text-xs text-left divide-y divide-gaming-border/60">
                <thead>
                  <tr className="text-slate-500 bg-black/20">
                    <th className="py-3 px-4 font-bold">REQUEST ID</th>
                    <th className="py-3 px-4 font-bold">USER DETAILS</th>
                    <th className="py-3 px-4 font-bold">TYPE / REF</th>
                    <th className="py-3 px-4 font-bold">AMOUNT</th>
                    <th className="py-3 px-4 font-bold text-center">STATUS</th>
                    <th className="py-3 px-4 font-bold text-right">ACTION COMMANDS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gaming-border/30">
                  {filteredRequests.map((req) => (
                    <tr 
                      key={req.id} 
                      id={`req-row-${req.id}`} 
                      className={`hover:bg-white/[0.02] cursor-pointer ${
                        selectedRequest?.id === req.id ? 'bg-neon-purple/[0.04]' : ''
                      }`}
                      onClick={() => setSelectedRequest(req)}
                    >
                      <td className="py-3.5 px-4 font-bold text-neon-purple">{req.id}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-200 leading-none">{req.username}</div>
                        <div className="text-[10px] text-slate-500 leading-none mt-1">{req.userEmail}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-300 font-semibold leading-none">{req.paymentMethod}</div>
                        <div className="text-[10px] text-slate-500 leading-none mt-1 truncate max-w-[140px]">{req.referenceNo}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-neon-green">${req.amount.toFixed(2)}</div>
                        <div className="text-[10px] text-slate-400 mt-1">+{req.credits} CR</div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-sans font-semibold uppercase ${
                          req.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          req.status === 'declined' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {req.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`admin-btn-approve-${req.id}`}
                              onClick={() => handleApprove(req)}
                              className="p-1 px-2.5 bg-neon-green hover:brightness-110 active:scale-95 text-black font-display font-black text-[10px] uppercase rounded transition-all cursor-pointer flex items-center gap-0.5"
                              title="Set status of request to Complete and add credits"
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                              Accept
                            </button>
                            <button
                              id={`admin-btn-decline-${req.id}`}
                              onClick={() => handleDecline(req)}
                              className="p-1 px-2.5 bg-red-600 hover:bg-red-700 text-slate-100 font-display font-medium text-[10px] uppercase rounded transition-all cursor-pointer flex items-center gap-0.5"
                              title="Decline deposit transaction"
                            >
                              <X className="w-3 h-3" />
                              Decline
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 italic pr-2">Audited</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>

        {/* RIGHT COMPONENT: Interactive Request Details & Real-time Live Log Console (4 cols) */}
        <section className="lg:col-span-4 space-y-6">
          
          {/* Detailed Request review panel */}
          <div className="p-5 bg-gaming-card border border-gaming-border rounded-xl text-left space-y-4">
            <h3 className="font-display font-bold text-xs uppercase tracking-widest text-slate-300 pb-2 border-b border-gaming-border/60">
              Interactive Inspector
            </h3>

            {selectedRequest ? (
              <div className="space-y-4 text-xs font-mono">
                <div className="space-y-2.5">
                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">ID CODE:</span>
                    <span className="text-neon-purple font-semibold">{selectedRequest.id}</span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">REQUEST BY:</span>
                    <span className="text-slate-200">{selectedRequest.username}</span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">USER E-MAIL:</span>
                    <span className="text-slate-300 text-[11px] truncate max-w-[180px]">{selectedRequest.userEmail}</span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">PAYMENT TYPE:</span>
                    <span className="text-slate-200">{selectedRequest.paymentMethod}</span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">REFERENCE:</span>
                    <span className="text-neon-cyan max-w-[180px] truncate">{selectedRequest.referenceNo}</span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">CREDIT RECHARGE:</span>
                    <span className="text-slate-200 font-bold">+{selectedRequest.credits} CR</span>
                  </div>

                  <div className="flex justify-between py-1 border-b border-gaming-border/20">
                    <span className="text-slate-500">USD STATEMENT:</span>
                    <span className="text-neon-green font-bold">${selectedRequest.amount}</span>
                  </div>

                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">CURRENT STATUS:</span>
                    <span className={`uppercase font-semibold text-[10px] ${
                      selectedRequest.status === 'approved' ? 'text-emerald-400' :
                      selectedRequest.status === 'declined' ? 'text-red-400' :
                      'text-amber-400'
                    }`}>{selectedRequest.status}</span>
                  </div>
                </div>

                {selectedRequest.status === 'pending' && (
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      id="inspect-approve-btn"
                      type="button"
                      onClick={() => handleApprove(selectedRequest)}
                      className="py-2 bg-neon-green text-black font-display font-bold uppercase text-[10px] tracking-wider rounded-md hover:brightness-110 active:scale-95 transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      Accept Order
                    </button>

                    <button
                      id="inspect-decline-btn"
                      type="button"
                      onClick={() => handleDecline(selectedRequest)}
                      className="py-2 bg-red-600 text-slate-100 font-display font-semibold uppercase text-[10px] tracking-wider rounded-md hover:bg-red-700 active:scale-95 transition-all text-center flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-[11px] text-slate-500 font-mono leading-relaxed">
                Click on any row item from the queue list to inspect transfer receipts and execute SQL status changes.
              </div>
            )}
          </div>

          {/* Secure PDO queries activity log */}
          <div className="p-5 bg-black border border-gaming-border rounded-xl text-left space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gaming-border/60">
              <h3 className="font-display font-bold text-xs uppercase tracking-widest text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-neon-purple" />
                Live MySQL Terminal
              </h3>
              
              <button
                id="clear-db-terminal-logs-btn"
                onClick={() => setSqlQueryLogs(['// Terminal logs cleared. Connection stable...'])}
                className="text-[9px] font-mono text-slate-500 hover:text-slate-300 transition-all"
              >
                Clear Log
              </button>
            </div>

            <div className="h-56 overflow-y-auto bg-black text-[#39ff14]/80 p-3 rounded-lg font-mono text-[9px] space-y-1 select-none">
              {sqlQueryLogs.map((logStr, idx) => (
                <div key={idx} className="leading-normal break-all">
                  {logStr}
                </div>
              ))}
            </div>
          </div>

        </section>

      </div>

    </div>
  );
}
