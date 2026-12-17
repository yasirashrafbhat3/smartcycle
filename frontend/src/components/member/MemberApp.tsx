import React, { useState } from 'react';
import { Home, BarChart3, QrCode, Trophy, Gift, Zap, Flame, Play, Pause, Square, Bluetooth, Usb } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAsip } from '../../context/AsipContext';
import { EnergyRing3D } from '../shared/EnergyRing3D';

export const MemberApp: React.FC = () => {
  const { memberTab, setMemberTab, currentMember, machines, activeWorkout, startWorkout, togglePause, setResistance, endWorkout, gymMembers, rewards, redemptions, redeemReward, activeChannel, hardwareConnected } = useAsip();
  const [scanId, setScanId] = useState('ASIP-001');
  const [scanMsg, setScanMsg] = useState('');
  const [redeemCode, setRedeemCode] = useState('');

  const pct = Math.min(100, Math.round((currentMember.weeklyProgressWh / currentMember.weeklyGoalWh) * 100));
  const m1Live = machines.find((m) => m.id === 'ASIP-001')?.liveTelemetry;

  return (
    <div className="flex justify-center p-4">
      <div className="flex h-[780px] w-full max-w-[440px] flex-col overflow-hidden rounded-[2rem] bg-white border border-slate-200 shadow-2xl shadow-blue-100/70">
        <header className="flex items-center justify-between border-b border-slate-100 bg-blue-50/70 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm"><Zap className="h-4 w-4 fill-current" /></div>
            <div>
              <span className="text-sm font-extrabold text-slate-900">ASIP Rider</span>
              <p className="text-[10px] font-medium text-blue-600">{activeChannel}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white border border-blue-100 px-3 py-1 text-xs font-bold text-blue-700 shadow-2xs">
            <Flame className="h-3.5 w-3.5 text-amber-500" />{currentMember.streakDays} Day Streak
          </span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
          {memberTab === 'home' && (
            <>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Pedal. Generate. Earn.</p>
                <h2 className="text-2xl font-extrabold text-slate-900">Hi, {currentMember.name}</h2>
              </div>

              {/* 3D Interactive Bicycle Wheel Preview */}
              <div className="rounded-3xl bg-white border border-blue-100 overflow-hidden shadow-md shadow-blue-50">
                <div className="flex items-center justify-between px-4 pt-3">
                  <span className="text-xs font-bold text-slate-600">Live 3D Cycle Wheel</span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${hardwareConnected ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                    {hardwareConnected ? 'Live Signal Connected' : 'Waiting for Signal'}
                  </span>
                </div>
                <EnergyRing3D watts={m1Live?.watts ?? 0} voltage={m1Live?.voltage ?? 0} isPaused={false} />
                <div className="grid grid-cols-2 gap-2.5 p-3.5 pt-1 bg-white">
                  <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-sky-50 border border-blue-100 p-3 text-center">
                    <p className="text-xs font-bold text-slate-600">Live Voltage</p>
                    <p className="text-3xl font-extrabold text-blue-700 mt-0.5">{(m1Live?.voltage ?? 0).toFixed(2)} <span className="text-sm font-bold text-blue-500">Volts</span></p>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-sky-50 border border-blue-100 p-3 text-center">
                    <p className="text-xs font-bold text-slate-600">Live Power</p>
                    <p className="text-3xl font-extrabold text-blue-700 mt-0.5">{(m1Live?.watts ?? 0).toFixed(2)} <span className="text-sm font-bold text-blue-500">Watts</span></p>
                  </div>
                </div>
                <div className="px-3.5 pb-3.5 text-center">
                  <p className="text-xs font-medium text-slate-500">Electric Current: <span className="font-bold text-slate-800">{((m1Live?.current ?? 0) * 1000).toFixed(0)} Milliamps</span></p>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white p-4 flex items-center justify-between shadow-lg shadow-blue-200">
                <div>
                  <p className="text-xs font-medium text-blue-100">Energy Points Balance</p>
                  <p className="text-3xl font-extrabold">{currentMember.epBalance.toLocaleString()} <span className="text-sm font-semibold">Points</span></p>
                  <p className="text-xs text-blue-100 mt-1">Weekly Goal: {currentMember.weeklyProgressWh} / {currentMember.weeklyGoalWh} Watt-hours ({pct}%)</p>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/80 text-sm font-extrabold bg-white/10">{pct}%</div>
              </div>

              <button onClick={async () => { await startWorkout('ASIP-001'); setMemberTab('scan'); }} className="w-full flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 py-3.5 text-sm font-extrabold text-white shadow-md transition">
                <QrCode className="h-5 w-5" /> Start Live Ride (ASIP-001)
              </button>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-white p-3 border border-slate-200/80 text-center">
                  <p className="text-[11px] font-medium text-slate-500">Calories</p>
                  <p className="text-lg font-extrabold text-blue-600">{currentMember.todayCalories}</p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-200/80 text-center">
                  <p className="text-[11px] font-medium text-slate-500">Distance</p>
                  <p className="text-lg font-extrabold text-slate-800">{currentMember.todayKm} km</p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-200/80 text-center">
                  <p className="text-[11px] font-medium text-slate-500">Energy</p>
                  <p className="text-lg font-extrabold text-slate-800">{currentMember.todayWh} Wh</p>
                </div>
              </div>
            </>
          )}

          {memberTab === 'scan' && !activeWorkout && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">Connect Cycle Hardware</h2>
              <div className="rounded-2xl bg-white p-4 border border-slate-200 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {machines.map((m) => (
                    <button key={m.id} onClick={() => setScanId(m.id)} className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${scanId === m.id ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                      {m.id} ({m.status})
                    </button>
                  ))}
                </div>
                <input value={scanId} onChange={(e) => setScanId(e.target.value.toUpperCase())} className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 font-mono text-sm text-slate-900" placeholder="ASIP-001" />
                {scanMsg && <p className="text-xs text-red-600">{scanMsg}</p>}
                <button onClick={async () => { const r = await startWorkout(scanId); if (!r.ok) setScanMsg(r.message); }} className="w-full rounded-xl bg-blue-600 py-3 font-extrabold text-white">
                  Connect &amp; Start Live Session
                </button>
              </div>
            </div>
          )}

          {memberTab === 'scan' && activeWorkout && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-600">
                  <Usb className="h-3.5 w-3.5" /><Bluetooth className="h-3.5 w-3.5" /> {activeWorkout.machineId} • {activeChannel}
                </span>
                <span className="font-mono text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg">{Math.floor(activeWorkout.elapsedSec / 60)}:{String(activeWorkout.elapsedSec % 60).padStart(2, '0')}</span>
              </div>

              {/* 3D Wheel rotates directly with DC motor */}
              <div className="rounded-3xl bg-white border border-blue-100 overflow-hidden shadow-md shadow-blue-50">
                <EnergyRing3D watts={activeWorkout.watts} voltage={activeWorkout.voltage} isPaused={activeWorkout.isPaused} />
              </div>

              {/* BIG Primary Metrics: Voltage & Calories */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white p-3.5 text-center shadow-md shadow-blue-100">
                  <p className="text-xs font-semibold text-blue-100">Live Voltage</p>
                  <p className="text-3xl font-extrabold mt-0.5">{activeWorkout.voltage.toFixed(2)}</p>
                  <p className="text-[11px] font-bold text-blue-100">Volts</p>
                </div>
                <div className="rounded-2xl bg-white border-2 border-blue-200 p-3.5 text-center shadow-sm">
                  <p className="text-xs font-bold text-slate-600">Calories Burned</p>
                  <p className="text-3xl font-extrabold text-blue-700 mt-0.5">{activeWorkout.calories.toFixed(1)}</p>
                  <p className="text-[11px] font-bold text-slate-500">Kilocalories</p>
                </div>
              </div>

              {/* BIG Secondary Row: Power & Energy */}
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-2.5">
                  <p className="text-[11px] font-semibold text-slate-600">Electric Power</p>
                  <p className="text-xl font-extrabold text-blue-700">{activeWorkout.watts.toFixed(2)} <span className="text-xs font-bold">Watts</span></p>
                </div>
                <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-2.5">
                  <p className="text-[11px] font-semibold text-slate-600">Energy Generated</p>
                  <p className="text-xl font-extrabold text-blue-700">{activeWorkout.wh.toFixed(3)} <span className="text-xs font-bold">Watt-hours</span></p>
                </div>
              </div>

              {/* Normal Size Supporting Metrics (Full Words, No Short Forms) */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-white border border-slate-200/80 p-2">
                  <p className="text-[10px] font-medium text-slate-500">Current</p>
                  <p className="text-xs font-bold text-slate-800">{(activeWorkout.current * 1000).toFixed(0)} mA</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200/80 p-2">
                  <p className="text-[10px] font-medium text-slate-500">Speed</p>
                  <p className="text-xs font-bold text-slate-800">{activeWorkout.speedKmh} km/h</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200/80 p-2">
                  <p className="text-[10px] font-medium text-slate-500">Distance</p>
                  <p className="text-xs font-bold text-slate-800">{activeWorkout.distanceKm.toFixed(2)} km</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200/80 p-2">
                  <p className="text-[10px] font-medium text-slate-500">Points</p>
                  <p className="text-xs font-bold text-amber-600">+{activeWorkout.epEarned}</p>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                <div className="flex justify-between text-xs mb-1"><span className="text-slate-600">Pedal Resistance</span><span className="text-blue-600 font-bold">Level {activeWorkout.resistance}</span></div>
                <input type="range" min={1} max={10} value={activeWorkout.resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full accent-blue-600" />
              </div>

              <div className="h-24 rounded-xl bg-white border border-slate-200/80 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeWorkout.powerHistory}>
                    <XAxis dataKey="time" hide /><YAxis hide domain={[0, 'auto']} />
                    <Tooltip />
                    <Area type="monotone" dataKey="watts" stroke="#2563eb" fill="#3b82f633" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button onClick={togglePause} className="flex items-center justify-center gap-1.5 rounded-xl bg-white border border-blue-200 py-2.5 text-xs font-bold text-blue-700">
                  {activeWorkout.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />} {activeWorkout.isPaused ? 'Resume' : 'Pause'}
                </button>
                <button onClick={endWorkout} className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white">
                  <Square className="h-4 w-4 fill-current" /> Finish &amp; Save
                </button>
              </div>
            </div>
          )}

          {memberTab === 'progress' && (
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900">Your Real Session History</h2>
              <div className="rounded-2xl bg-white p-4 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex justify-between"><span className="text-slate-500">Rider Name</span><span className="font-bold text-slate-900">{currentMember.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Completed Workouts</span><span className="font-bold text-blue-600">{currentMember.workoutsCount}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Total Energy Generated</span><span className="font-bold text-blue-600">{currentMember.totalKwh} Kilowatt-hours</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Today's Distance</span><span className="font-bold text-slate-900">{currentMember.todayKm} Kilometers</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Today's Calories Burned</span><span className="font-bold text-blue-600">{currentMember.todayCalories} Kilocalories</span></div>
              </div>
            </div>
          )}

          {memberTab === 'leaderboard' && (
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-slate-900">Gym Leaderboard</h2>
              {[...gymMembers].sort((a, b) => b.weeklyProgressWh - a.weeklyProgressWh).map((m, i) => (
                <div key={m.id} className="flex items-center justify-between rounded-xl bg-white p-3.5 border border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <span className="h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center">{i + 1}</span>
                    <div><p className="text-sm font-bold text-slate-900">{m.name}</p><p className="text-[11px] text-slate-500">{m.workoutsCount} sessions</p></div>
                  </div>
                  <span className="text-sm font-extrabold text-blue-600">{m.weeklyProgressWh} Watt-hours</span>
                </div>
              ))}
            </div>
          )}

          {memberTab === 'rewards' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-blue-50 p-3 border border-blue-200 flex justify-between items-center">
                <span className="text-xs font-semibold text-blue-900">Your Energy Points Balance</span>
                <span className="text-lg font-extrabold text-blue-700">{currentMember.epBalance} Points</span>
              </div>
              {redeemCode && (
                <div className="rounded-xl bg-sky-50 border border-sky-300 p-3 text-xs text-slate-800">
                  Redeemed! Show code at desk: <span className="font-mono font-extrabold text-blue-700">{redeemCode}</span>
                </div>
              )}
              {rewards.map((r) => (
                <div key={r.id} className="rounded-xl bg-white p-3.5 border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{r.title} <span className="text-[11px] text-slate-400">({r.stock} left)</span></p>
                    <p className="text-xs text-slate-500">{r.description}</p>
                  </div>
                  <button disabled={currentMember.epBalance < r.epCost || r.stock <= 0} onClick={async () => { const res = await redeemReward(r.id); if (res.ok && res.code) setRedeemCode(res.code); }} className="shrink-0 rounded-xl bg-blue-600 px-3 py-2 text-xs font-extrabold text-white disabled:opacity-40">
                    {r.epCost} Points
                  </button>
                </div>
              ))}
              {redemptions.map((rd) => (
                <div key={rd.id} className="rounded-xl bg-white border border-slate-200 p-2.5 flex justify-between text-xs">
                  <span className="font-mono font-bold text-blue-700">{rd.code} ({rd.rewardTitle})</span>
                  <span className="font-bold text-slate-600">{rd.status}</span>
                </div>
              ))}
            </div>
          )}
        </main>

        <nav className="grid grid-cols-5 border-t border-slate-200 bg-white py-2 text-[10px] font-bold">
          {[
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'progress', label: 'Stats', Icon: BarChart3 },
            { id: 'scan', label: 'Live Ride', Icon: QrCode },
            { id: 'leaderboard', label: 'Ranks', Icon: Trophy },
            { id: 'rewards', label: 'Rewards', Icon: Gift },
          ].map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setMemberTab(id as any)} className={`flex flex-col items-center gap-1 ${memberTab === id ? 'text-blue-600' : 'text-slate-400'}`}>
              <Icon className="h-4 w-4" /><span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};
