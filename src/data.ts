/**
 * Gaming Client - App Data & Configuration
 */

import { CreditPack, GameItem, Transaction, TransactionStatus, DepositRequest } from './types';

export const SYSTEM_AVATARS = [
  { id: 'avatar_ronin', name: 'Cyber Ronin', emoji: '⚔️', color: 'from-rose-500 to-red-700', border: 'border-red-500/50 hover:border-red-400' },
  { id: 'avatar_valkyrie', name: 'Neon Valkyrie', emoji: '⚡', color: 'from-cyan-400 to-blue-600', border: 'border-cyan-400/50 hover:border-cyan-300' },
  { id: 'avatar_spectre', name: 'Ghost Spectre', emoji: '🎭', color: 'from-purple-500 to-indigo-700', border: 'border-purple-500/50 hover:border-purple-400' },
  { id: 'avatar_juggernaut', name: 'Vanguard Titan', emoji: '🛡️', color: 'from-amber-500 to-orange-700', border: 'border-amber-500/50 hover:border-amber-400' },
  { id: 'avatar_oracle', name: 'Matrix Oracle', emoji: '👁️', color: 'from-emerald-400 to-teal-600', border: 'border-emerald-400/50 hover:border-emerald-300' }
];

export const CREDIT_PACKS: CreditPack[] = [
  {
    id: 'pack_bronze',
    name: 'Tactical Cache',
    credits: 500,
    bonusCredits: 0,
    price: 4.99,
    popular: false,
    color: 'slate',
    badge: 'Starter'
  },
  {
    id: 'pack_silver',
    name: 'Combat Core',
    credits: 1600,
    bonusCredits: 100,
    price: 14.99,
    popular: false,
    color: 'cyan',
    badge: 'Popular'
  },
  {
    id: 'pack_gold',
    name: 'Overlord Array',
    credits: 2800,
    bonusCredits: 300,
    price: 24.99,
    popular: true,
    color: 'indigo',
    badge: 'Best Value'
  },
  {
    id: 'pack_apex',
    name: 'Immortal Vault',
    credits: 6000,
    bonusCredits: 1000,
    price: 49.99,
    popular: false,
    color: 'emerald',
    badge: 'Heavy Weapon VIP'
  }
];

export const GAME_ITEMS: GameItem[] = [
  {
    id: 'item_katana',
    name: 'Muramasa Cyber-Edge',
    category: 'skin',
    price: 1800,
    image: '🗡️',
    premiumOnly: true,
    rarity: 'legendary'
  },
  {
    id: 'item_xp_boost',
    name: '3x Hyper XP Overdrive (24h)',
    category: 'boost',
    price: 350,
    image: '🔋',
    premiumOnly: false,
    rarity: 'rare'
  },
  {
    id: 'item_hud_pack',
    name: 'Retro Arcade HUD Theme',
    category: 'skin',
    price: 850,
    image: '🕹️',
    premiumOnly: false,
    rarity: 'epic'
  },
  {
    id: 'item_vip_token',
    name: 'Premium Season Pass Token',
    category: 'pass',
    price: 3000,
    image: '🎫',
    premiumOnly: true,
    rarity: 'legendary'
  }
];

export const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 'TXN_c2a8f903e1',
    amount: 14.99,
    credits: 1700,
    currency: 'USD',
    payment_method: 'Stripe Card',
    status: TransactionStatus.COMPLETED,
    created_at: '2026-06-08 17:15:30'
  },
  {
    id: 'TXN_e1c4b82d3a',
    amount: 4.99,
    credits: 500,
    currency: 'USD',
    payment_method: 'PayPal Express',
    status: TransactionStatus.COMPLETED,
    created_at: '2026-06-05 21:42:11'
  },
  {
    id: 'TXN_a7b9f36c2e',
    amount: 24.99,
    credits: 3100,
    currency: 'USD',
    payment_method: 'Stripe Card',
    status: TransactionStatus.FAILED,
    created_at: '2026-06-02 09:04:15'
  }
];

export const DEFAULT_DEPOSIT_REQUESTS: DepositRequest[] = [
  {
    id: 'REQ_ab73d8e',
    userId: 8851,
    username: 'VIP_Gamer99',
    userEmail: 'vip99@nexusgrid.gg',
    amount: 49.99,
    credits: 7000,
    paymentMethod: 'Manual Bank Transfer',
    referenceNo: 'REF-BANK-7729104',
    status: 'pending',
    created_at: '2026-06-09 14:22:15'
  },
  {
    id: 'REQ_fc28a11',
    userId: 2045,
    username: 'Sovereign_X',
    userEmail: 'sov_x@apexcorp.io',
    amount: 24.99,
    credits: 3100,
    paymentMethod: 'Crypto (BTC / USDT)',
    referenceNo: 'TxID: 0x82f1b4...b9c02',
    status: 'pending',
    created_at: '2026-06-09 16:05:40'
  },
  {
    id: 'REQ_de83f2a',
    userId: 3311,
    username: 'Ghost_Stalker',
    userEmail: 'ghost@shadow.net',
    amount: 14.99,
    credits: 1700,
    paymentMethod: 'Manual Bank Transfer',
    referenceNo: 'REF-BANK-1102928',
    status: 'pending',
    created_at: '2026-06-09 18:10:02'
  }
];

