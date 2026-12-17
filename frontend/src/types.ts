export type AppMode = 'member' | 'business';
export type MemberTab = 'home' | 'progress' | 'scan' | 'leaderboard' | 'rewards';
export type BusinessTab = 'overview' | 'machines' | 'live' | 'members' | 'analytics' | 'rewards';
export type MachineStatus = 'Available' | 'In Use' | 'Offline';

export interface Machine {
  id: string;
  name: string;
  model: string;
  zone: string;
  maxWatts: number;
  status: MachineStatus;
  totalKwh: number;
  currentRider?: string;
  liveTelemetry?: {
    voltage: number;
    current: number;
    watts: number;
    wh: number;
    speedKmh: number;
    durationSec: number;
    history: { t: string; watts: number }[];
  };
}

export interface ActiveWorkout {
  machineId: string;
  machineName: string;
  elapsedSec: number;
  isPaused: boolean;
  resistance: number;
  voltage: number;
  current: number;
  watts: number;
  wh: number;
  speedKmh: number;
  distanceKm: number;
  calories: number;
  epEarned: number;
  powerHistory: { time: string; watts: number }[];
}

export interface MemberProfile {
  id: string;
  name: string;
  avatarInitials: string;
  tier: string;
  epBalance: number;
  streakDays: number;
  weeklyGoalWh: number;
  weeklyProgressWh: number;
  todayWh: number;
  todayKm: number;
  todayCalories: number;
  totalKwh: number;
  workoutsCount: number;
  status: 'Active' | 'Inactive';
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  category: 'Gear' | 'Nutrition' | 'Membership';
  epCost: number;
  stock: number;
  active: boolean;
  codePrefix: string;
}

export interface RedemptionRecord {
  id: string;
  code: string;
  rewardId: string;
  rewardTitle: string;
  memberId: string;
  memberName: string;
  epCost: number;
  status: 'Pending' | 'Approved';
  createdAt: string;
}
