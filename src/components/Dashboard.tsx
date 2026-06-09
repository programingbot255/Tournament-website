import React, { useState } from 'react';
import { UserProfile, Transaction, GameItem, PlanType, TransactionStatus } from '../types';
import { SYSTEM_AVATARS, GAME_ITEMS } from '../data';
import { 
  Crown, Sparkles, LogOut, Coins, Plus, 
  ShoppingBag, Shield, Award, Calendar, Zap, 
  History, CheckCircle2, User, Trophy, Flame
} from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  transactions: Transaction[];
  onLogout: () => void;
  onOpenTopup: () => void;
  onUpdateUser: (updated: UserProfile) => void;
}

export default function Dashboard({ user, transactions, onLogout, onOpenTopup, onUpdateUser }: DashboardProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'skin' | 'boost' | 'pass'>('all');
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [dailyClaimed, setDailyClaimed] = useState(false);

  // Filter game store items
  const filteredItems = GAME_ITEMS.filter(
    item => activeCategory === 'all' || item.category === activeCategory
  );

  // Handle Avatar Change
  const selectAvatar = (avatarId: string) => {
    onUpdateUser({
      ...user,
      avatarId
    });
  };

  // Get active avatar specs
  const activeAvatar = SYSTEM_AVATARS.find(a => a.id === user.avatarId) || SYSTEM_AVATARS[0];

  // Daily reward top up simulator
  const handleClaimDaily = () => {
    if (dailyClaimed) return;
    
    const xpGain = 150;
    const creditGain = 80;
    
    let newXp = user.xp + xpGain;
    let newLevel = user.level;
    const maxXp = user.maxXp;

    if (newXp >= maxXp) {
      newXp = newXp - maxXp;
      newLevel += 1;
    }

    onUpdateUser({
      ...user,
      balance: user.balance + creditGain,
      level: newLevel,
      xp: newXp
    });

    setDailyClaimed(true);
    setPurchaseSuccess(`Daily reward claimed! Received +${creditGain} Credits & +${xpGain} EXP!`);
    setTimeout(() => setPurchaseSuccess(null), 3500);
  };

  // Handle Purchase utilizing credits balance
  const handlePurchaseItem = (item: GameItem) => {
    setPurchaseSuccess(null);
    setPurchaseError(null);

    if (item.premiumOnly && user.plan !== PlanType.PREMIUM) {
      setPurchaseError(`Premium Membership needed to unlock the legendary "${item.name}". Upgrade now!`);
      setTimeout(() => setPurchaseError(null), 4500);
      return;
    }

    if (user.balance < item.price) {
      setPurchaseError(`Insufficient credits. You need ${item.price - user.balance} more Credits to purchase this overlay.`);
      setTimeout(() => setPurchaseError(null), 4500);
      return;
    }

    // Process valid purchase
    const updatedUser: UserProfile = {
      ...user,
      balance: user.balance - item.price
    };
    onUpdateUser(updatedUser);

    setPurchaseSuccess(`UNLOCKED: ${item.name} acquired successfully! Added to inventory config.`);
    setTimeout(() => setPurchaseSuccess(null), 3500);
  };

  return (
    <div id="cyber-dashboard" className="w-full max-w-7xl mx-auto px-4 py-6 relative z-10 space-y-6">
      
      {/* 1. Header HUD row */}
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-xl bg-gaming-card/90 border border-gaming-border box-glow-cyan backdrop-blur-md">
        
        {/* Profile info left */}
        <div className="flex items-center gap-4">
          
          {/* Avatar sphere with animations and custom borders */}
          <div className={`w-16 h-16 rounded-xl bg-gradient-to-tr ${activeAvatar.color} flex items-center justify-center text-3xl border-2 shadow-lg relative`}>
            <span>{activeAvatar.emoji}</span>
            {user.plan === PlanType.PREMIUM && (
              <span className="absolute -top-2 -right-2 bg-neon-amber text-slate-900 rounded-full p-1 border border-black animate-pulse">
                <Crown className="w-3 h-3" />
              </span>
            )}
          </div>

          <div className="text-left space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-black text-xl text-slate-100 tracking-wide uppercase">
                {user.username}
              </h1>
              {user.plan === PlanType.PREMIUM ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neon-amber/20 text-neon-amber text-[10px] font-display font-bold tracking-widest uppercase border border-neon-amber/30">
                  <Crown className="w-3 h-3" />
                  VIP PREMIUM
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-850/60 text-slate-400 text-[10px] font-mono tracking-widest uppercase border border-gaming-border">
                  Standard Mode
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1 text-neon-cyan">
                <Trophy className="w-3.5 h-3.5" />
                {user.rank}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 flex items-center gap-1">
                Level {user.level}
              </span>
            </div>
          </div>
        </div>

        {/* Stateful Cash Balance HUD Center/Right */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          
          {/* Balance Block */}
          <div className="p-3 bg-black/40 border border-gaming-border rounded-xl flex items-center gap-3 hover:border-neon-cyan transition-all min-w-[170px]">
            <div className="p-2 rounded-lg bg-neon-cyan/10 border border-neon-cyan/20">
              <Coins className="w-5 h-5 text-neon-cyan" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-none">NEXUS BALANCE</p>
              <p className="text-xl font-display font-black text-slate-100 italic leading-none mt-1">
                {user.balance.toLocaleString()} <span className="text-xs text-neon-cyan">CR</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Top Up Launch btn */}
            <button
              id="top-up-hud-btn"
              type="button"
              onClick={onOpenTopup}
              className="py-3 px-5 bg-gradient-to-r from-neon-cyan to-neon-purple text-black font-display font-extrabold uppercase tracking-widest text-xs rounded-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-black stroke-[3]" />
              Add Balance
            </button>

            {/* Logout */}
            <button
              id="logout-btn"
              type="button"
              onClick={onLogout}
              className="p-3 border border-gaming-border hover:bg-white/5 text-slate-400 hover:text-slate-100 rounded-xl transition-all cursor-pointer"
              title="Sign Out Connection"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Grid of panels */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Operations and Stats (4 cols) */}
        <section className="lg:col-span-4 space-y-6">
          
          {/* Daily reward module */}
          <div className="p-5 bg-gaming-card/90 border border-gaming-border rounded-xl text-left space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-medium text-xs text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4 text-neon-cyan" />
                Vanguard Supply Drops
              </h3>
              <span className="text-[10px] font-mono text-[#39ff14] bg-[#39ff14]/10 px-1.5 py-0.5 rounded">
                Available Daily
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Charge your energy! Collect daily tactical payouts to fuel store purchases or customize weapons matrices.
            </p>

            <button
              id="claim-daily-btn"
              type="button"
              disabled={dailyClaimed}
              onClick={handleClaimDaily}
              className={`w-full py-2.5 rounded-lg font-display text-xs font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                dailyClaimed
                  ? 'bg-gaming-border text-slate-500 cursor-not-allowed border border-gaming-border'
                  : 'bg-neon-cyan/15 hover:bg-neon-cyan/25 border border-neon-cyan/30 text-neon-cyan hover:scale-[1.01]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              {dailyClaimed ? 'Drop Gathered (24h)' : 'Claim Daily +80 CR'}
            </button>
          </div>

          {/* Level progress panel */}
          <div className="p-5 bg-gaming-card/90 border border-gaming-border rounded-xl text-left space-y-4">
            <h3 className="font-display font-medium text-xs text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Award className="w-4 h-4 text-neon-purple" />
              Operative Experience
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-slate-400">EXP LEVEL {user.level}</span>
                <span className="text-neon-purple">{user.xp} / {user.maxXp} XP</span>
              </div>
              
              {/* Progress track */}
              <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden border border-gaming-border">
                <div 
                  className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(168,85,247,0.3)]"
                  style={{ width: `${(user.xp / user.maxXp) * 100}%` }}
                ></div>
              </div>

              <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between mt-1">
                <span>Tier: {user.rank}</span>
                <span>{user.plan === PlanType.PREMIUM ? '3x Booster Enabled' : 'No Boost Active'}</span>
              </div>
            </div>
          </div>

          {/* Avatar customized command terminal */}
          <div className="p-5 bg-gaming-card/90 border border-gaming-border rounded-xl text-left space-y-4">
            <h3 className="font-display font-medium text-xs text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <User className="w-4 h-4 text-neon-cyan" />
              Choose Custom Emblem
            </h3>

            <div className="grid grid-cols-5 gap-2.5">
              {SYSTEM_AVATARS.map((av) => (
                <button
                  key={av.id}
                  id={`avatar-btn-${av.id}`}
                  onClick={() => selectAvatar(av.id)}
                  title={av.name}
                  className={`aspect-square rounded-lg bg-gradient-to-tr ${av.color} flex items-center justify-center text-xl border-2 transition-all cursor-pointer ${
                    user.avatarId === av.id
                      ? 'border-neon-cyan scale-110 box-glow-cyan'
                      : 'border-gaming-border hover:scale-105 hover:border-slate-400'
                  }`}
                >
                  {av.emoji}
                </button>
              ))}
            </div>
            
            <p className="text-[10px] text-slate-500 font-mono leading-tight">
              Changes apply instantly to the global status headers and transactions registry.
            </p>
          </div>

        </section>

        {/* RIGHT COLUMN: Interactive Weapons Store & Perks (8 cols) */}
        <section className="lg:col-span-8 space-y-6">
          
          {/* Tactical Armory Shop */}
          <div className="p-5 bg-gaming-card/90 border border-gaming-border rounded-xl text-left space-y-4">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-gaming-border/60">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-neon-cyan" />
                <h3 className="font-display font-extrabold text-sm text-slate-200 uppercase tracking-wider">
                  Nexus Tactical Armory
                </h3>
              </div>

              {/* Sub-categories */}
              <div className="flex gap-1 bg-black/40 p-0.5 rounded-lg border border-gaming-border">
                {(['all', 'skin', 'boost', 'pass'] as const).map((cat) => (
                  <button
                    key={cat}
                    id={`shop-filter-${cat}`}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1 text-[10px] font-mono rounded-md uppercase tracking-wider transition-all cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-neon-cyan text-black font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications inside armory */}
            {purchaseSuccess && (
              <div id="shop-success" className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center gap-2 font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{purchaseSuccess}</span>
              </div>
            )}

            {purchaseError && (
              <div id="shop-error" className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-lg flex items-center gap-2 font-mono">
                <Shield className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{purchaseError}</span>
              </div>
            )}

            {/* Armory Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredItems.map((item) => {
                const canAfford = user.balance >= item.price;
                const isPremiumLocked = item.premiumOnly && user.plan !== PlanType.PREMIUM;
                
                return (
                  <div 
                    key={item.id}
                    id={`item-${item.id}`}
                    className={`p-4 rounded-xl border flex gap-3 relative overflow-hidden transition-all duration-200 ${
                      isPremiumLocked
                        ? 'bg-black/60 border-gaming-border/40 opacity-75'
                        : 'bg-black/30 border-gaming-border hover:border-slate-500 hover:bg-black/40'
                    }`}
                  >
                    {/* Item icon graphic */}
                    <div className="w-14 h-14 rounded-xl bg-gaming-border/40 flex items-center justify-center text-3xl border border-gaming-border/60">
                      {item.image}
                    </div>

                    {/* Desc. */}
                    <div className="flex-1 flex flex-col justify-between text-left space-y-1">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display font-medium text-xs text-slate-100">
                            {item.name}
                          </h4>
                          
                          {/* Rarity Tag */}
                          <span className={`text-[9px] font-mono uppercase px-1 rounded ${
                            item.rarity === 'legendary' ? 'text-neon-amber bg-neon-amber/10' :
                            item.rarity === 'epic' ? 'text-neon-purple bg-neon-purple/10' :
                            'text-neon-cyan bg-neon-cyan/10'
                          }`}>
                            {item.rarity}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                          Category: {item.category}
                        </div>
                      </div>

                      {/* Cash Action */}
                      <div className="flex items-center justify-between pt-1 border-t border-gaming-border/30 mt-2">
                        <div className="flex items-end gap-1 font-display">
                          <span className="text-slate-200 text-sm font-semibold">{item.price}</span>
                          <span className="text-neon-cyan text-[10px] font-mono leading-none">CR</span>
                        </div>

                        {isPremiumLocked ? (
                          <div className="inline-flex items-center gap-0.5 text-neon-amber text-[10px] font-mono">
                            <Crown className="w-3 h-3" />
                            Premium Only
                          </div>
                        ) : (
                          <button
                            id={`buy-btn-${item.id}`}
                            onClick={() => handlePurchaseItem(item)}
                            className={`px-3 py-1 rounded text-[10px] font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
                              canAfford
                                ? 'bg-neon-cyan hover:bg-neon-cyan/90 text-black'
                                : 'bg-gaming-border text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            Acquire
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </section>

      </main>

      {/* 4. MySQL / PHP Secure Transaction History log board */}
      <footer className="p-5 bg-gaming-card/90 border border-gaming-border rounded-xl text-left space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gaming-border/60">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-neon-cyan animate-pulse-slow" />
            <h3 className="font-display font-extrabold text-xs uppercase tracking-widest text-slate-300">
              Audit Logs: MySQL payments Database
            </h3>
          </div>
          
          <span className="font-mono text-[10px] text-slate-400">
            SHOWING LATEST {transactions.length} RELATIONAL RECORDS
          </span>
        </div>

        {transactions.length === 0 ? (
          <div id="no-transactions-alert" className="py-6 text-center text-xs text-slate-500 font-mono">
            No payments synced. Click "Add Balance" on your client HUD to start.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="transactions-table" className="w-full font-mono text-xs text-left divide-y divide-gaming-border/50">
              <thead>
                <tr className="text-slate-500">
                  <th className="py-2.5 font-bold">TRANSACTION ID</th>
                  <th className="py-2.5 font-bold">AMOUNT</th>
                  <th className="py-2.5 font-bold">CREDITS</th>
                  <th className="py-2.5 font-bold">GATEWAY METHOD</th>
                  <th className="py-2.5 font-bold">CREATED TIME</th>
                  <th className="py-2.5 font-bold text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gaming-border/30 text-slate-300">
                {transactions.map((t) => (
                  <tr key={t.id} id={`row-${t.id}`} className="hover:bg-white/[0.01]">
                    <td className="py-3 text-neon-cyan font-bold">{t.id}</td>
                    <td className="py-3 font-semibold text-neon-green">${t.amount.toFixed(2)}</td>
                    <td className="py-3 text-slate-200">+{t.credits} CR</td>
                    <td className="py-3 text-slate-400">{t.payment_method}</td>
                    <td className="py-3 text-slate-500">{t.created_at}</td>
                    <td className="py-3 text-right">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] tracking-wide font-medium uppercase font-sans ${
                        t.status === TransactionStatus.COMPLETED ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                        t.status === TransactionStatus.FAILED ? 'bg-red-500/10 text-red-400 border border-red-500/15' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/15'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </footer>

    </div>
  );
}
