import React from 'react';
import { Smartphone, Building2, Zap, Radio, Usb, Bluetooth } from 'lucide-react';
import { AsipProvider, useAsip } from './context/AsipContext';
import { MemberApp } from './components/member/MemberApp';
import { BusinessDashboard } from './components/business/BusinessDashboard';

const Shell: React.FC = () => {
  const { mode, setMode, backendOnline, hardwareConnected, directSerialConnected, connectDirectSerial, activeChannel } = useAsip();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-2.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs"><Zap className="h-4 w-4 fill-current" /></div>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900">ASIP Smart Energy Fitness</h1>
              <p className="text-[10px] font-medium text-blue-600">Rider: Yasir Bhat</p>
            </div>
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button onClick={() => setMode('member')} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${mode === 'member' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600'}`}>
              <Smartphone className="h-3.5 w-3.5" /> Rider View
            </button>
            <button onClick={() => setMode('business')} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${mode === 'business' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600'}`}>
              <Building2 className="h-3.5 w-3.5" /> Admin View
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <button onClick={connectDirectSerial} className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 border transition ${directSerialConnected ? 'border-blue-600 bg-blue-600 text-white' : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
              <Usb className="h-3.5 w-3.5" /><Bluetooth className="h-3.5 w-3.5" /> {directSerialConnected ? 'Direct Connected' : 'Connect USB / BT'}
            </button>
            <span className={`rounded-xl px-2.5 py-1.5 border ${backendOnline ? 'border-sky-200 bg-sky-50 text-sky-700' : 'border-red-200 bg-red-50 text-red-600'}`}>
              {backendOnline ? 'DB Online' : 'DB Offline'}
            </span>
            <span className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 border ${hardwareConnected ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-100 text-slate-500'}`}>
              <Radio className="h-3.5 w-3.5" /> {hardwareConnected ? activeChannel : 'No Signal'}
            </span>
          </div>
        </div>
      </header>
      {mode === 'member' ? <MemberApp /> : <BusinessDashboard />}
    </div>
  );
};

export default function App() {
  return <AsipProvider><Shell /></AsipProvider>;
}
