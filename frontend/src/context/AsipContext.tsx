import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ActiveWorkout, AppMode, BusinessTab, Machine, MachineStatus, MemberProfile, MemberTab, RedemptionRecord, RewardItem } from '../types';

const API = import.meta.env.VITE_API_URL || 'https://smartcycle-02ty.onrender.com/api';

interface AsipCtx {
  mode: AppMode; setMode: (m: AppMode) => void;
  backendOnline: boolean;
  hardwareConnected: boolean;
  directSerialConnected: boolean;
  activeChannel: string;
  connectDirectSerial: () => Promise<void>;
  memberTab: MemberTab; setMemberTab: (t: MemberTab) => void;
  businessTab: BusinessTab; setBusinessTab: (t: BusinessTab) => void;
  currentMember: MemberProfile; gymMembers: MemberProfile[]; machines: Machine[];
  activeWorkout: ActiveWorkout | null; rewards: RewardItem[]; redemptions: RedemptionRecord[];
  startWorkout: (id: string) => Promise<{ ok: boolean; message: string }>;
  togglePause: () => void; setResistance: (v: number) => void; endWorkout: () => Promise<void>;
  addMachine: (id: string, name: string, zone: string, maxWatts: number) => Promise<void>;
  setMachineStatus: (id: string, status: MachineStatus) => void;
  redeemReward: (id: string) => Promise<{ ok: boolean; code?: string; message: string }>;
  approveCode: (code: string) => Promise<{ ok: boolean; message: string }>;
}

const Ctx = createContext<AsipCtx | null>(null);

const DEFAULT_MEMBER: MemberProfile = {
  id: 'MEM-101', name: 'Yasir Bhat', avatarInitials: 'YB', tier: 'Blue Volt', epBalance: 0, streakDays: 1,
  weeklyGoalWh: 1200, weeklyProgressWh: 0, todayWh: 0, todayKm: 0, todayCalories: 0, totalKwh: 0, workoutsCount: 0, status: 'Active',
};

export const AsipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppMode>('member');
  const [backendOnline, setBackendOnline] = useState(false);
  const [hardwareConnected, setHardwareConnected] = useState(false);
  const [directSerialConnected, setDirectSerialConnected] = useState(false);
  const [activeChannel, setActiveChannel] = useState('Waiting');
  const [memberTab, setMemberTab] = useState<MemberTab>('home');
  const [businessTab, setBusinessTab] = useState<BusinessTab>('overview');
  const [currentMember, setCurrentMember] = useState<MemberProfile>(DEFAULT_MEMBER);
  const [gymMembers, setGymMembers] = useState<MemberProfile[]>([DEFAULT_MEMBER]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>([]);
  const directLiveRef = useRef<{ v: number; a: number; w: number; ts: number } | null>(null);

  const connectDirectSerial = async () => {
    const nav = navigator as any;
    if (!nav.serial) {
      alert('Direct USB/Bluetooth browser connection requires Google Chrome or Microsoft Edge.');
      return;
    }
    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 9600 });
      setDirectSerialConnected(true);
      setActiveChannel('Browser USB / BT Direct');
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable);
      const reader = decoder.readable.getReader();
      let buffer = '';
      let seq = 1;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (line.startsWith('{') && line.endsWith('}')) {
            try {
              const pkt = JSON.parse(line);
              const v = Number(pkt.voltage_v ?? 0);
              const a = Number(pkt.current_a ?? 0);
              const w = Number(pkt.power_w ?? Number((v * a).toFixed(4)));
              directLiveRef.current = { v, a, w, ts: Date.now() };
              seq++;
              fetch(`${API}/telemetry`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ machine_id: 'ASIP-001', sequence_number: seq, voltage_v: v, current_a: a, power_w: w, source: 'BROWSER-DIRECT' }),
              }).catch(() => {});
            } catch {}
          }
        }
      }
    } catch {
      setDirectSerialConnected(false);
    }
  };

  const syncFromServer = async () => {
    try {
      const res = await fetch(`${API}/bootstrap`);
      if (!res.ok) return;
      const data = await res.json();
      setBackendOnline(true);

      const mappedMachines: Machine[] = data.machines.map((m: any) => {
        const lt = m.live_telemetry;
        return {
          id: m.id, name: m.name, model: 'ASIP-UNO-INA219', zone: m.zone, maxWatts: 450,
          status: m.status, totalKwh: m.total_kwh, currentRider: m.current_rider,
          liveTelemetry: lt ? {
            voltage: lt.voltage_v, current: lt.current_a, watts: lt.power_w, wh: 0,
            speedKmh: lt.voltage_v > 0.05 ? Number((lt.voltage_v * 18 + lt.power_w * 2).toFixed(1)) : 0,
            durationSec: 0, history: [{ t: 'Now', watts: lt.power_w }],
          } : undefined,
        };
      });
      setMachines(mappedMachines);

      const mappedMembers: MemberProfile[] = data.members.map((m: any) => ({
        id: m.id, name: 'Yasir Bhat', avatarInitials: 'YB',
        tier: m.ep_balance >= 1000 ? 'Apex Blue' : 'Volt Rider',
        epBalance: m.ep_balance, streakDays: m.streak_days, weeklyGoalWh: m.weekly_goal_wh,
        weeklyProgressWh: m.weekly_progress_wh, todayWh: m.today_wh, todayKm: m.today_km,
        todayCalories: m.today_calories, totalKwh: m.total_kwh, workoutsCount: m.workouts_count, status: 'Active',
      }));
      setGymMembers(mappedMembers);
      if (mappedMembers.length > 0) setCurrentMember(mappedMembers[0]);

      setRewards(data.rewards.map((r: any) => ({
        id: r.id, title: r.title, description: r.description, category: r.category,
        epCost: r.ep_cost, stock: r.stock, active: true, codePrefix: r.code_prefix,
      })));

      setRedemptions(data.redemptions.map((rd: any) => ({
        id: String(rd.id), code: rd.code, rewardId: rd.reward_id, rewardTitle: rd.reward_title,
        memberId: rd.member_id, memberName: rd.member_name, epCost: rd.ep_cost, status: rd.status, createdAt: rd.created_at,
      })));

      const m1 = data.machines.find((x: any) => x.id === 'ASIP-001');
      const lt = m1?.live_telemetry;
      const direct = directLiveRef.current;
      const useDirect = direct && (Date.now() - direct.ts) < 4000;
      const freshBackend = lt && ((Date.now() - Date.parse(lt.timestamp)) / 1000) < 6;

      if (useDirect) {
        setHardwareConnected(true);
        setActiveChannel('Browser USB / BT Direct');
      } else if (freshBackend) {
        setHardwareConnected(true);
        setActiveChannel(lt.source || 'USB-WIRE');
      } else {
        setHardwareConnected(false);
        setActiveChannel('Waiting for Hardware');
      }

      setActiveWorkout((prev) => {
        if (!prev || prev.isPaused) return prev;
        const v = useDirect ? direct!.v : (freshBackend ? Number(lt.voltage_v) : 0);
        const a = useDirect ? direct!.a : (freshBackend ? Number(lt.current_a) : 0);
        const rawW = useDirect ? direct!.w : (freshBackend ? Number(lt.power_w) : 0);
        const watts = rawW > 0 ? rawW : Number((v * a).toFixed(4));
        const newWh = Number((prev.wh + watts / 3600).toFixed(5));
        const speedKmh = v > 0.05 ? Number((v * 18 + watts * 2).toFixed(1)) : 0;
        const newDist = Number((prev.distanceKm + speedKmh / 3600).toFixed(3));
        const newCal = Number((prev.calories + (watts + v * 0.5) * 0.002).toFixed(2));
        const epEarned = Math.floor(newWh * 100) + (v > 0.2 ? 1 : 0);
        const nextSec = prev.elapsedSec + 1;
        const time = `${Math.floor(nextSec / 60)}:${String(nextSec % 60).padStart(2, '0')}`;

        return {
          ...prev, elapsedSec: nextSec, voltage: v, current: a, watts, wh: newWh,
          speedKmh, distanceKm: newDist, calories: newCal, epEarned,
          powerHistory: [...prev.powerHistory.slice(-19), { time, watts: Number((watts > 0 ? watts : v).toFixed(3)) }],
        };
      });
    } catch {
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    syncFromServer();
    const timer = setInterval(syncFromServer, 600);
    return () => clearInterval(timer);
  }, []);

  const startWorkout = async (rawId: string) => {
    const id = rawId.trim().toUpperCase();
    try {
      const res = await fetch(`${API}/sessions/start`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ machine_id: id, member_id: currentMember.id }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, message: data.detail || 'Cannot start session' };
      setActiveWorkout({
        machineId: id, machineName: data.machine_name, elapsedSec: 0, isPaused: false, resistance: 4,
        voltage: 0, current: 0, watts: 0, wh: 0, speedKmh: 0, distanceKm: 0, calories: 0, epEarned: 0,
        powerHistory: [{ time: '0:00', watts: 0 }],
      });
      await syncFromServer();
      return { ok: true, message: `Connected to ${id}` };
    } catch {
      return { ok: false, message: 'Backend offline. Start uvicorn on port 8000.' };
    }
  };

  const togglePause = () => setActiveWorkout((p) => p ? { ...p, isPaused: !p.isPaused } : null);
  const setResistance = (v: number) => setActiveWorkout((p) => p ? { ...p, resistance: v } : null);

  const endWorkout = async () => {
    if (!activeWorkout) return;
    try {
      await fetch(`${API}/sessions/end`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machine_id: activeWorkout.machineId, member_id: currentMember.id,
          energy_wh: activeWorkout.wh, distance_km: activeWorkout.distanceKm, calories: Math.round(activeWorkout.calories),
        }),
      });
    } finally {
      setActiveWorkout(null);
      setMemberTab('home');
      await syncFromServer();
    }
  };

  const addMachine = async (id: string, name: string, zone: string) => {
    await fetch(`${API}/machines`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, zone }),
    });
    await syncFromServer();
  };

  const setMachineStatus = (id: string, status: MachineStatus) => {
    setMachines((ms) => ms.map((m) => m.id === id ? { ...m, status } : m));
  };

  const redeemReward = async (rewardId: string) => {
    try {
      const res = await fetch(`${API}/rewards/redeem`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reward_id: rewardId, member_id: currentMember.id }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, message: data.detail || 'Redemption failed' };
      await syncFromServer();
      return { ok: true, code: data.code, message: 'Redeemed!' };
    } catch {
      return { ok: false, message: 'Server error' };
    }
  };

  const approveCode = async (code: string) => {
    try {
      const res = await fetch(`${API}/rewards/verify`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, message: data.detail || 'Invalid code' };
      await syncFromServer();
      return { ok: true, message: data.message };
    } catch {
      return { ok: false, message: 'Server error' };
    }
  };

  return (
    <Ctx.Provider value={{ mode, setMode, backendOnline, hardwareConnected, directSerialConnected, activeChannel, connectDirectSerial, memberTab, setMemberTab, businessTab, setBusinessTab, currentMember, gymMembers, machines, activeWorkout, rewards, redemptions, startWorkout, togglePause, setResistance, endWorkout, addMachine, setMachineStatus, redeemReward, approveCode }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAsip = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Wrap in AsipProvider');
  return c;
};
