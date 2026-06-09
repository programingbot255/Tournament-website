/**
 * Gaming Client - Type Definitions
 */

export enum PlanType {
  FREE = 'free',
  PREMIUM = 'premium'
}

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  DECLINED = 'declined'
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  plan: PlanType;
  premium_until: string | null;
  balance: number; // In-game Gold/Credits
  level: number;
  xp: number;
  maxXp: number;
  rank: string;
  avatarId: string;
  isAdmin?: boolean;
}

export interface DepositRequest {
  id: string; // REQ_...
  userId: number;
  username: string;
  userEmail: string;
  amount: number;
  credits: number;
  paymentMethod: string; // 'manual_bank', 'manual_crypto'
  referenceNo: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
}

export interface Transaction {
  id: string; // TXN_...
  amount: number; // USD/EUR
  credits: number; // Game credits gained
  currency: string;
  payment_method: string;
  status: TransactionStatus;
  created_at: string;
}

export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  bonusCredits: number;
  price: number;
  popular: boolean;
  color: string; // tailwind color prefix e.g., 'cyan', 'purple'
  badge?: string;
}

export interface GameItem {
  id: string;
  name: string;
  category: 'skin' | 'boost' | 'pass' | 'exclusive';
  price: number;
  image: string;
  premiumOnly: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}
