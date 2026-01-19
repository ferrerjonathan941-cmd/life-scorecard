
import React, { useState, useEffect, useRef } from 'react';
import { UserGoal, GoalTemplate, GoalLog } from '../types';
import { IconRenderer } from './IconRenderer';
import { Check, Sparkles, Timer, Plus, Minus } from 'lucide-react';

interface CardProps {
  userGoal: UserGoal;
  template: GoalTemplate;
  log?: GoalLog;
  onUpdate: (val: Partial<GoalLog>) => void;
}

const Burst: React.FC = () => (
  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
    {[...Array(6)].map((_, i) => (
      <div 
        key={i} 
        className="sparkle" 
        style={{ 
          animation: 'sparkle 0.6s ease-out forwards',
          transform: `rotate(${i * 60}deg) translateY(-20px)` 
        }} 
      />
    ))}
  </div>
);

export const BooleanCard: React.FC<CardProps> = ({ userGoal, template, log, onUpdate }) => {
  const isDone = !!log?.valueBoolean;
  const [showBurst, setShowBurst] = useState(false);

  const handleToggle = () => {
    if (!isDone) {
      setShowBurst(true);
      setTimeout(() => setShowBurst(false), 600);
    }
    onUpdate({ valueBoolean: !isDone });
  };

  return (
    <div className={`relative bg-zinc-900/50 p-5 rounded-3xl border transition-all duration-500 mb-4 overflow-hidden ${isDone ? 'done-card border-zinc-800' : 'border-zinc-800 hover:border-zinc-700'}`}>
      {showBurst && <Burst />}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isDone ? 'bg-zinc-800 text-zinc-500' : 'bg-zinc-800 text-red-500'}`}>
            <IconRenderer name={template.icon} size={22} className={isDone ? 'text-zinc-600' : 'text-red-500'} />
          </div>
          <div>
            <h3 className={`font-bold tracking-tight ${isDone ? 'text-zinc-500' : 'text-zinc-100'}`}>{template.name}</h3>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
              {isDone ? 'Completed' : 'Daily Goal'}
            </span>
          </div>
        </div>
        <button 
          onClick={handleToggle}
          className={`h-12 px-6 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 ${isDone ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-100 text-black active:scale-95'}`}
        >
          {isDone ? <Check size={18} strokeWidth={3} /> : 'Confirm'}
        </button>
      </div>
    </div>
  );
};

export const NumberCard: React.FC<CardProps> = ({ userGoal, template, log, onUpdate }) => {
  const target = userGoal.targetValue || template.defaultTarget || 0;
  const current = log?.valueNumber || 0;
  const isDone = current >= target;
  const [showBurst, setShowBurst] = useState(false);

  const updateVal = (diff: number) => {
    const newVal = Math.max(0, current + diff);
    if (!isDone && newVal >= target) {
      setShowBurst(true);
      setTimeout(() => setShowBurst(false), 600);
    }
    onUpdate({ valueNumber: newVal });
  };

  return (
    <div className={`relative bg-zinc-900/50 p-5 rounded-3xl border transition-all duration-500 mb-4 overflow-hidden ${isDone ? 'done-card border-zinc-800' : 'border-zinc-800'}`}>
      {showBurst && <Burst />}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isDone ? 'bg-zinc-800 text-zinc-500' : 'bg-zinc-800 text-red-500'}`}>
            <IconRenderer name={template.icon} size={22} className={isDone ? 'text-zinc-600' : 'text-red-500'} />
          </div>
          <div>
            <h3 className={`font-bold tracking-tight ${isDone ? 'text-zinc-500' : 'text-zinc-100'}`}>{template.name}</h3>
            <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">{current} / {target} {template.unit}</p>
          </div>
        </div>
        {isDone && <Check size={20} className="text-emerald-500" />}
      </div>
      
      <div className="flex items-center space-x-2">
        <button onClick={() => updateVal(-1)} className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-400 active:bg-zinc-700">
          <Minus size={18} />
        </button>
        <div className="flex-1 bg-zinc-950 h-12 rounded-xl flex items-center justify-center font-mono text-lg font-bold text-zinc-100 border border-zinc-800">
          {current}
        </div>
        <button onClick={() => updateVal(1)} className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-100 active:bg-zinc-700">
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
};

export const TimerCard: React.FC<CardProps> = ({ userGoal, template, log, onUpdate }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(log?.durationMinutes || 0);
  const timerRef = useRef<number | null>(null);
  const target = userGoal.targetValue || template.defaultTarget || 0;
  const isDone = elapsed >= target;
  const [showBurst, setShowBurst] = useState(false);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setElapsed(prev => {
          const next = prev + 1;
          if (next === target) {
            setShowBurst(true);
            setTimeout(() => setShowBurst(false), 600);
          }
          return next;
        });
      }, 60000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning, target]);

  const handleFinish = () => {
    setIsRunning(false);
    onUpdate({ durationMinutes: elapsed });
  };

  return (
    <div className={`relative bg-zinc-900/50 p-5 rounded-3xl border transition-all duration-500 mb-4 overflow-hidden ${isDone ? 'done-card border-zinc-800' : 'border-zinc-800'}`}>
      {showBurst && <Burst />}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isDone ? 'bg-zinc-800 text-zinc-500' : 'bg-zinc-800 text-red-500'}`}>
            <IconRenderer name={template.icon} size={22} className={isDone ? 'text-zinc-600' : 'text-red-500'} />
          </div>
          <div>
            <h3 className={`font-bold tracking-tight ${isDone ? 'text-zinc-500' : 'text-zinc-100'}`}>{template.name}</h3>
            <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">{elapsed} / {target} min</p>
          </div>
        </div>
        <div className={`font-mono text-lg font-bold ${isRunning ? 'text-red-500 animate-pulse' : 'text-zinc-400'}`}>
          {elapsed}m
        </div>
      </div>
      <div className="flex space-x-2">
        <button 
          onClick={() => setIsRunning(!isRunning)} 
          className={`flex-1 h-12 rounded-xl font-bold text-xs uppercase tracking-widest border ${isRunning ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-zinc-800 border-zinc-700 text-zinc-100'}`}
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button onClick={handleFinish} className="px-6 h-12 bg-zinc-100 text-black rounded-xl font-bold text-xs uppercase tracking-widest active:scale-95">
          Log
        </button>
      </div>
    </div>
  );
};
