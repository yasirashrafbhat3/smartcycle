import React, { useState } from 'react';
import { LayoutDashboard, Cpu, Radio, Users, Gift, Plus } from 'lucide-react';
import { useAsip } from '../../context/AsipContext';
import { BusinessTab, MachineStatus } from '../../types';

export const BusinessDashboard: React.FC = () => {
  const { businessTab, setBusinessTab, machines, addMachine, setMachineStatus, gymMembers, redemptions, approveCode, activeChannel } = useAsip();
  const [newId, setNewId] = useState('ASIP-002');
  const [newName, setNewName] = useState('Smart Cycle #2');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');

  const totalKwh = machines.reduce((s, m) => s + m.totalKwh, 0);
  const activeBikes = machines.filter((m) => m.status === 'In Use' || m.liveTelemetry);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.75rem)] max-w-7xl flex-col md:flex-row">
      <aside className="w-full md:w-60 border-b md:border-b-0 md:border-r border-slate-200 bg-white p-4 flex md:flex-col gap-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
          { id: 'machines', label: 'Machines & QR', Icon: Cpu },
          { id: 'live', label: 'Live Telemetry', Icon: Radio },
          { id: 'members', label: 'Riders', Icon: Users },
          { id: 'rewards', label: 'Rewards Desk', Icon: Gift },
        ].map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setBusinessTab(id as BusinessTab)} className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold whitespace-nowrap ${businessTab === id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-blue-50'}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        ))}
      </aside>

      <div className="flex-1 p-5 space-y-6">
        {businessTab === 'overview' && (
          <>
            <h2 className="text-xl font-extrabold text-slate-900">ASIP Control Overview</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white p-4 border border-slate-200"><p className="text-xs text-slate-500">Active Rider</p><p className="text-xl font-extrabold text-blue-600 mt-1">Yasir Bhat</p></div>
              <div className="rounded-2xl bg-white p-4 border border-slate-200"><p className="text-xs text-slate-500">Connected Units</p><p className="text-2xl font-extrabold text-slate-900 mt-1">{machines.length}</p></div>
              <div className="rounded-2xl bg-white p-4 border border-slate-200"><p className="text-xs text-slate-500">Total Energy</p><p className="text-2xl font-extrabold text-blue-600 mt-1">{totalKwh.toFixed(3)} kWh</p></div>
              <div className="rounded-2xl bg-white p-4 border border-slate-200"><p className="text-xs text-slate-500">Input Link</p><p className="text-sm font-extrabold text-sky-600 mt-2">{activeChannel}</p></div>
            </div>
          </>
        )}

        {businessTab === 'machines' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Hardware Units &amp; QR Codes</h2>
            <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-4 border border-slate-200">
              <input value={newId} onChange={(e) => setNewId(e.target.value.toUpperCase())} placeholder="ASIP-002" className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-mono" />
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Machine Name" className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs" />
              <button onClick={() => addMachine(newId, newName, 'Cardio Zone', 450)} className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-extrabold text-white">
                <Plus className="h-4 w-4" /> Add Cycle
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {machines.map((m) => (
                <div key={m.id} className="rounded-2xl bg-white p-4 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold text-blue-600">{m.id}</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.zone} • {m.totalKwh} kWh generated</p>
                  </div>
                  <select value={m.status} onChange={(e) => setMachineStatus(m.id, e.target.value as MachineStatus)} className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs">
                    <option value="Available">Available</option>
                    <option value="In Use">In Use</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {businessTab === 'live' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Live Arduino Sensor Stream</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeBikes.map((m) => (
                <div key={m.id} className="rounded-2xl bg-white border border-blue-200 p-4 flex justify-between items-center shadow-2xs">
                  <div>
                    <p className="font-mono text-xs font-bold text-blue-600">{m.id} • {activeChannel}</p>
                    <p className="text-base font-bold text-slate-900">{m.currentRider || 'Yasir Bhat'}</p>
                    <p className="text-xs text-slate-500">{(m.liveTelemetry?.voltage ?? 0).toFixed(2)} V • {((m.liveTelemetry?.current ?? 0) * 1000).toFixed(0)} mA</p>
                  </div>
                  <p className="text-3xl font-extrabold text-blue-600">{(m.liveTelemetry?.watts ?? 0).toFixed(2)} W</p>
                </div>
              ))}
              {activeBikes.length === 0 && <p className="text-xs text-slate-500">Waiting for sensor readings from Arduino...</p>}
            </div>
          </div>
        )}

        {businessTab === 'members' && (
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">Registered Riders</h2>
            {gymMembers.map((m) => (
              <div key={m.id} className="rounded-xl bg-white p-4 border border-slate-200 flex justify-between items-center">
                <div><p className="font-bold text-slate-900">{m.name} <span className="text-xs text-slate-400">({m.id})</span></p><p className="text-xs text-slate-500">{m.workoutsCount} workouts • {m.totalKwh} kWh</p></div>
                <span className="font-extrabold text-blue-600">{m.epBalance} EP</span>
              </div>
            ))}
          </div>
        )}

        {businessTab === 'rewards' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Verify Redemption Code</h2>
            <div className="flex gap-2">
              <input value={verifyInput} onChange={(e) => setVerifyInput(e.target.value.toUpperCase())} placeholder="ASIP-SHK-1234" className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 text-xs font-mono" />
              <button onClick={async () => { const r = await approveCode(verifyInput); setVerifyMsg(r.message); }} className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-extrabold text-white">Approve Code</button>
            </div>
            {verifyMsg && <p className="text-xs font-bold text-blue-600">{verifyMsg}</p>}
            <div className="space-y-2">
              {redemptions.map((r) => (
                <div key={r.id} className="rounded-xl bg-white p-3 border border-slate-200 flex justify-between items-center text-xs">
                  <span><strong className="font-mono text-blue-600">{r.code}</strong> — {r.rewardTitle} ({r.memberName})</span>
                  <span className="font-bold text-slate-700">{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
