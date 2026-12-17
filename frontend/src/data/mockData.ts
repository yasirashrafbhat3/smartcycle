import { Machine, MemberProfile, RedemptionRecord, RewardItem } from '../types';

export const INITIAL_MACHINES: Machine[] = [
  { id: 'ASIP-001', name: 'EcoCycle Pro #1', model: 'ASIP-Gen3 Spin', zone: 'Cardio Zone A', maxWatts: 450, status: 'Available', totalKwh: 142.8 },
  {
    id: 'ASIP-002', name: 'EcoCycle Pro #2', model: 'ASIP-Gen3 Spin', zone: 'Cardio Zone A', maxWatts: 450, status: 'In Use', totalKwh: 189.4, currentRider: 'Priya Nair',
    liveTelemetry: { voltage: 48.2, current: 4.5, watts: 217, wh: 94.5, speedKmh: 28.4, durationSec: 1560, history: [{ t: '4s', watts: 204 }, { t: '2s', watts: 215 }, { t: 'Now', watts: 217 }] },
  },
  { id: 'ASIP-003', name: 'VoltRunner Sprint #3', model: 'ASIP-Gen3 Spin', zone: 'HIIT Studio', maxWatts: 500, status: 'Available', totalKwh: 215.1 },
  { id: 'ASIP-004', name: 'PowerRecliner #4', model: 'ASIP-Recumbent', zone: 'Recovery Bay', maxWatts: 300, status: 'Offline', totalKwh: 64.9 },
];

export const INITIAL_MEMBER: MemberProfile = {
  id: 'MEM-101', name: 'Yasir Bhat', avatarInitials: 'YB', tier: 'Volt Tier', epBalance: 1450, streakDays: 9,
  weeklyGoalWh: 1200, weeklyProgressWh: 845, todayWh: 185, todayKm: 9.4, todayCalories: 248, totalKwh: 18.6, workoutsCount: 42, status: 'Active',
};

export const INITIAL_MEMBERS: MemberProfile[] = [
  INITIAL_MEMBER,
  { id: 'MEM-102', name: 'Priya Nair', avatarInitials: 'PN', tier: 'Apex Grid', epBalance: 2340, streakDays: 14, weeklyGoalWh: 1500, weeklyProgressWh: 1340, todayWh: 265, todayKm: 13.8, todayCalories: 356, totalKwh: 31.2, workoutsCount: 68, status: 'Active' },
  { id: 'MEM-103', name: 'Rohan Mehta', avatarInitials: 'RM', tier: 'Volt Tier', epBalance: 980, streakDays: 6, weeklyGoalWh: 1000, weeklyProgressWh: 920, todayWh: 310, todayKm: 15.1, todayCalories: 410, totalKwh: 22.4, workoutsCount: 51, status: 'Active' },
];

export const INITIAL_REWARDS: RewardItem[] = [
  { id: 'REW-1', title: 'Gym Gloves', description: 'Breathable padded grip gloves with ASIP green stitching.', category: 'Gear', epCost: 450, stock: 14, active: true, codePrefix: 'GLV' },
  { id: 'REW-2', title: 'Protein Shaker', description: '700ml matte insulated shaker bottle.', category: 'Nutrition', epCost: 300, stock: 22, active: true, codePrefix: 'SHK' },
  { id: 'REW-3', title: '20% Renewal Discount', description: '20% off next month gym fee at reception.', category: 'Membership', epCost: 900, stock: 50, active: true, codePrefix: 'MEM' },
];

export const INITIAL_REDEMPTIONS: RedemptionRecord[] = [
  { id: 'RED-1001', code: 'ASIP-SHK-4821', rewardId: 'REW-2', rewardTitle: 'Protein Shaker', memberId: 'MEM-102', memberName: 'Priya Nair', epCost: 300, status: 'Pending', createdAt: 'Today, 11:20 AM' },
];

export const PROGRESS_CHART = [
  { label: 'Mon', wh: 135, km: 7.1, cal: 185 },
  { label: 'Tue', wh: 170, km: 8.9, cal: 230 },
  { label: 'Wed', wh: 110, km: 5.8, cal: 150 },
  { label: 'Thu', wh: 195, km: 10.2, cal: 265 },
  { label: 'Fri', wh: 150, km: 7.8, cal: 205 },
  { label: 'Sat', wh: 210, km: 11.4, cal: 288 },
  { label: 'Today', wh: 185, km: 9.4, cal: 248 },
];
