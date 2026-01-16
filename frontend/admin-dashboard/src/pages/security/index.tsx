import React, { useState } from 'react';
import { ShieldAlert, Terminal, Lock, Globe } from 'lucide-react';

const SecurityMonitoring = () => {
  const [alerts] = useState([
    { id: '1', type: 'CRITICAL', msg: 'Potential Voice Spoofing detected in us-east-1', time: '2 mins ago' },
    { id: '2', type: 'HIGH', msg: 'Prompt Firewall blocked injection attempt - Tenant B', time: '15 mins ago' }
  ]);

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Security & Trust Center</h1>
        <div className="flex gap-4">
          <span className="flex items-center text-green-600 text-sm font-medium">
            <Globe className="w-4 h-4 mr-1" /> All Regions Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard title="Total Blocks" value="1,429" icon={<Lock className="w-4 h-4" />} />
        <MetricCard title="Anomalies" value="12" icon={<ShieldAlert className="w-4 h-4 text-red-500" />} />
        <MetricCard title="Audit Health" value="100%" icon={<Terminal className="w-4 h-4" />} />
        <MetricCard title="mTLS Status" value="Enforced" icon={<Lock className="w-4 h-4 text-blue-500" />} />
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Live Threat Stream</h2>
        {alerts.map(alert => (
          <div key={alert.id} className={`p-4 rounded-lg border flex items-start gap-4 ${alert.type === 'CRITICAL' ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
            <ShieldAlert className={`w-5 h-5 ${alert.type === 'CRITICAL' ? 'text-red-600' : 'text-slate-600'}`} />
            <div className="flex-1">
              <div className="font-bold text-slate-900">{alert.type} Alert</div>
              <div className="text-slate-700">{alert.msg}</div>
            </div>
            <div className="text-xs text-slate-500 font-mono">{alert.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</span>
      {icon}
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
  </div>
);

export default SecurityMonitoring;
