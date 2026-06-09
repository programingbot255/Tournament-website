import React, { useState } from 'react';
import { X, CreditCard, ChevronRight, Sparkles, ShieldCheck, Heart, AlertCircle, Coins, Gift, Loader2 } from 'lucide-react';
import { CreditPack, Transaction, TransactionStatus, PlanType, UserProfile } from '../types';
import { CREDIT_PACKS } from '../data';

interface AddBalanceModalProps {
  onClose: () => void;
  user: UserProfile;
  onPaymentSuccess: (addedCredits: number, upgradedToPremium: boolean, amountPaid: number, method: string) => void;
}

export default function AddBalanceModal({ onClose, user, onPaymentSuccess }: AddBalanceModalProps) {
  const [selectedPack, setSelectedPack] = useState<CreditPack>(CREDIT_PACKS[2]); // Gold pack preselected
  const [paymentMethod, setPaymentMethod] = useState<'stripe_card' | 'paypal'>('stripe_card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<1 | 2>(1); // 1: Choose pack, 2: Checkout details

  // Credit Card mock details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [paypalEmail, setPaypalEmail] = useState(user.email || '');
  const [errorMsg, setErrorMsg] = useState('');

  // Dev monitoring simulation
  const [sqlStatements, setSqlStatements] = useState<string[]>([]);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) { value = value.slice(0, 16); }
    // format as 4-4-4-4
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) { value = value.slice(0, 4); }
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setCardExpiry(value);
  };

  const handleCVVChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 3);
    setCardCVV(value);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Check custom fields
    if (paymentMethod === 'stripe_card') {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setErrorMsg('Please input a valid 16-digit credit card.');
        return;
      }
      if (!cardExpiry.includes('/') || cardExpiry.length < 5) {
        setErrorMsg('Invalid Expiry Date (MM/YY).');
        return;
      }
      if (cardCVV.length < 3) {
        setErrorMsg('Invalid Secure 3-digit CVV key.');
        return;
      }
    } else {
      if (!paypalEmail.includes('@')) {
        setErrorMsg('Please enter a valid PayPal email.');
        return;
      }
    }

    setIsProcessing(true);
    setSqlStatements([
      'START TRANSACTION;',
      `INSERT INTO payments (user_id, amount, currency, status) VALUES (${user.id}, ${selectedPack.price}, "USD", "pending");`,
    ]);

    // Simulate transaction delay
    setTimeout(() => {
      setSqlStatements((prev) => [
        ...prev,
        '-- VERIFYING TRANSACTION WITH GATEWAY API...',
        '-- PAYMENT RESPONSE: APPROVED (Transaction Authorized ID TXN_' + Math.random().toString(36).substr(2, 9) + ')',
        `UPDATE payments SET status = "completed" WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 1;`,
      ]);

      setTimeout(() => {
        const addedCredits = selectedPack.credits + selectedPack.bonusCredits;
        // Check if package upgrades them to Premium or if they purchase the Premium upgrade
        const upgradedToPremium = selectedPack.price >= 24.99; // Gold pack automatically grants premium

        setSqlStatements((prev) => [
          ...prev,
          `UPDATE users SET balance = balance + ${addedCredits}${upgradedToPremium ? ', plan = "premium", premium_until = DATE_ADD(NOW(), INTERVAL 30 DAY)' : ''} WHERE id = ${user.id};`,
          'COMMIT; -- TRANSACTION COMPLETED SAFELY AND PERSISTED'
        ]);

        setTimeout(() => {
          setIsProcessing(false);
          onPaymentSuccess(addedCredits, upgradedToPremium, selectedPack.price, paymentMethod);
        }, 1200);

      }, 1000);

    }, 1500);
  };

  return (
    <div id="add-balance-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-2xl bg-gaming-card border border-gaming-border rounded-xl box-glow-cyan overflow-hidden relative my-8">
        
        {/* Header decoration */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-rose"></div>

        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gaming-border/60 bg-black/30">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-neon-cyan" />
            <h2 className="font-display font-bold text-slate-200 tracking-wider uppercase text-sm md:text-base">
              Nexus Top-Up <span className="text-neon-cyan glow-cyan">Command</span>
            </h2>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-100 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Pack Selection */}
        {step === 1 && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {CREDIT_PACKS.map((pack) => {
                const isSelected = selectedPack.id === pack.id;
                const creditGains = pack.credits + pack.bonusCredits;
                
                return (
                  <button
                    key={pack.id}
                    id={`pack-btn-${pack.id}`}
                    type="button"
                    onClick={() => setSelectedPack(pack)}
                    className={`relative p-4 rounded-xl border flex flex-col justify-between text-left transition-all duration-200 hover:scale-[1.02] cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-b from-gaming-border to-black-40 border-neon-cyan active:brightness-110'
                        : 'bg-black/40 border-gaming-border hover:border-slate-500'
                    }`}
                  >
                    {/* Badge */}
                    {pack.badge && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[9px] font-display font-medium tracking-widest text-[#000] uppercase bg-neon-cyan box-glow-cyan">
                        {pack.badge}
                      </span>
                    )}

                    <div className="space-y-2 mt-2">
                      <div className="font-mono text-[10px] text-slate-400 uppercase tracking-widest">
                        {pack.name}
                      </div>

                      {/* Large Credits Indicator */}
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display font-black text-2xl text-slate-100 italic">
                          {pack.credits}
                        </span>
                        <span className="text-neon-cyan text-[11px] font-mono">CR</span>
                      </div>

                      {/* Display Bonus Credits */}
                      {pack.bonusCredits > 0 ? (
                        <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-neon-purple/20 text-neon-purple text-[9px] font-mono">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>+{pack.bonusCredits} Free!</span>
                        </div>
                      ) : (
                        <div className="h-4"></div>
                      )}
                    </div>

                    {/* Pricing element */}
                    <div className="mt-6 border-t border-gaming-border/60 pt-3 flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-400">PRICE</span>
                      <span className="font-display font-black text-lg text-neon-green glow-green">
                        ${pack.price}
                      </span>
                    </div>

                    {/* Highlights if it gives Premium level */}
                    {pack.price >= 24.99 && (
                      <div className="absolute bottom-1 right-1">
                        <Gift className="w-3.5 h-3.5 text-neon-purple animate-bounce" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Informational Box for automatic Premium tier perks */}
            {selectedPack.price >= 24.99 ? (
              <div id="premium-bonus-info" className="p-3.5 bg-gradient-to-r from-neon-purple/20 to-black-40 border border-neon-purple/40 rounded-lg flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-neon-purple flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-display font-bold text-slate-200 tracking-wider uppercase">
                    GOLD OVERLORD BENEFIT <span className="text-neon-purple">ACTIVE</span>
                  </p>
                  <p className="text-[11px] text-slate-300">
                    This order satisfies the Premium threshold requirement. You will receive an immediate **30-Day VIP Gold crown tag upgrade, 3x Rank XP multipliers, and full pass token inclusion** instantly upon verification.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 bg-black/40 border border-gaming-border rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-display font-medium text-slate-300">
                    Standard Recharge Credits Pack
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Acquiring base credits top-ups. Want immediate Premium access and double XP multipliers? Upgrade to one of our Elite tier arrays ($24.99+) to gain automatic status allocation.
                  </p>
                </div>
              </div>
            )}

            {/* Finalize pack and move to checkout */}
            <div className="flex items-center justify-between border-t border-gaming-border/60 pt-5">
              <div className="space-y-0.5">
                <p className="text-[10px] text-slate-400 font-mono text-left">ITEM SELECTION</p>
                <p className="font-display font-bold text-slate-100 text-sm">
                  {selectedPack.name} - {selectedPack.credits + selectedPack.bonusCredits} Credits
                </p>
              </div>

              <button
                id="proceed-checkout-btn"
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-2.5 bg-gradient-to-r from-neon-cyan to-neon-purple hover:brightness-115 text-black font-display font-bold uppercase tracking-wider text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1"
              >
                Configure Payment
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Payment forms & security verification */}
        {step === 2 && (
          <form onSubmit={handleCheckout} className="p-6 space-y-6">
            
            {/* Payment Method Switcher */}
            <div className="space-y-2">
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest text-left">
                Choose Safe Billing Gateway
              </label>
              
              <div className="grid grid-cols-2 gap-4">
                <button
                  id="select-stripe-btn"
                  type="button"
                  onClick={() => setPaymentMethod('stripe_card')}
                  className={`p-3.5 rounded-lg border text-sm font-semibold tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'stripe_card'
                      ? 'border-neon-cyan bg-neon-cyan/5 text-slate-100'
                      : 'border-gaming-border bg-black/20 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-neon-cyan" />
                  Stripe Card
                </button>

                <button
                  id="select-paypal-btn"
                  type="button"
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-3.5 rounded-lg border text-sm font-semibold tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'paypal'
                      ? 'border-neon-purple bg-neon-purple/5 text-slate-100'
                      : 'border-gaming-border bg-black/20 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="text-neon-purple font-mono font-bold">P</span>
                  PayPal Express
                </button>
              </div>
            </div>

            {/* Simulated Form Fields */}
            {paymentMethod === 'stripe_card' ? (
              <div className="space-y-4">
                {/* Simulated Card Number */}
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest text-left mb-1">
                    Card Crypt Key (Number)
                  </label>
                  <input
                    id="card-number-input"
                    type="text"
                    required
                    disabled={isProcessing}
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="4111 2222 3333 4444"
                    className="w-full bg-black/45 border border-gaming-border text-slate-200 font-mono text-sm rounded-lg py-2.5 px-3 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
                  />
                </div>

                {/* Expiry and CVV side-by-side */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest text-left mb-1">
                      EXP DATE
                    </label>
                    <input
                      id="card-expiry-input"
                      type="text"
                      required
                      placeholder="MM/YY"
                      disabled={isProcessing}
                      value={cardExpiry}
                      onChange={handleExpiryChange}
                      className="w-full bg-black/45 border border-gaming-border text-slate-200 font-mono text-sm rounded-lg py-2.5 px-3 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest text-left mb-1">
                      SECURITY CVV
                    </label>
                    <input
                      id="card-cvv-input"
                      type="password"
                      required
                      placeholder="•••"
                      disabled={isProcessing}
                      value={cardCVV}
                      onChange={handleCVVChange}
                      className="w-full bg-black/45 border border-gaming-border text-slate-200 font-mono text-sm rounded-lg py-2.5 px-3 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest text-left mb-1">
                  Paypal Account Email
                </label>
                <input
                  id="paypal-email-input"
                  type="email"
                  required
                  disabled={isProcessing}
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  placeholder="name@billing-agent.com"
                  className="w-full bg-black/45 border border-gaming-border text-slate-200 font-mono text-sm rounded-lg py-2.5 px-3 focus:outline-none focus:border-neon-purple focus:ring-1 focus:ring-neon-purple"
                />
                <p className="text-[10px] text-slate-500 mt-1 text-left font-mono">
                  You will authenticate via the PayPal overlay popup secure checkout API.
                </p>
              </div>
            )}

            {/* Error alerts */}
            {errorMsg && (
              <div id="checkout-error" className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-lg flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Live SQL Output panel for debug visual */}
            {sqlStatements.length > 0 && (
              <div id="live-sql-logger" className="p-3 bg-black/80 border border-gaming-border rounded-lg text-[9px] font-mono text-[#39ff14]/80 space-y-0.5 text-left select-none max-h-36 overflow-y-auto">
                <div className="border-b border-gaming-border/50 pb-1 mb-1 text-slate-500">// PHP-PDO / MYSQL PACKET TRANSACTION FLOW</div>
                {sqlStatements.map((stmt, index) => (
                  <div key={index}>{stmt}</div>
                ))}
              </div>
            )}

            {/* Bottom Panel Actions */}
            <div className="flex items-center justify-between border-t border-gaming-border/60 pt-5">
              <button
                id="back-step-btn"
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setStep(1);
                  setSqlStatements([]);
                }}
                className="px-5 py-2.5 border border-gaming-border hover:bg-white/5 text-slate-300 hover:text-slate-100 font-display font-medium uppercase tracking-wider text-xs rounded-lg transition-all cursor-pointer"
              >
                Back to Packs
              </button>

              <button
                id="process-payment-btn"
                type="submit"
                disabled={isProcessing}
                className="px-6 py-2.5 bg-neon-green text-black font-display font-bold uppercase tracking-widest text-xs rounded-lg hover:brightness-110 disabled:opacity-50 transition-all cursor-pointer flex items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Transacting ${selectedPack.price}...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Authorize & Top-up ${selectedPack.price}
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Footer info line */}
        <div className="bg-black/40 px-6 py-3 border-t border-gaming-border/40 text-center flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-neon-cyan" />
          <span>AES-256 BIT END-TO-END CHECKOUT ENCRYPTION ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
