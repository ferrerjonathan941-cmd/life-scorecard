
import React, { useState, useEffect } from 'react';
import { storage } from '../lib/storage';
import { getTodayString, formatDateDisplay, isSunday, downloadProgressFile } from '../lib/utils';
import { BooleanCard, NumberCard, TimerCard } from '../components/GoalCards';
import { GoalLog } from '../types';
import { Archive, Flame, CheckCircle2, Circle } from 'lucide-react';

const Home: React.FC = () => {
  const [data, setData] = useState(storage.getData());
  const [justFinished, setJustFinished] = useState(false);
  const todayStr = getTodayString();
  const isItSunday = isSunday();
  
  const activeGoals = data.userGoals.filter(g => g.isActive);
  const todayLog = data.dailyLogs[todayStr];
  const stats = storage.getAllTimeStats(data);
  
  const handleUpdate = (userGoalId: string, val: Partial<GoalLog>) => {
    const newData = storage.logAction(userGoalId, val);
    setData(newData);
  };

  const getCompletionCount = () => {
    if (!todayLog) return 0;
    let completed = 0;
    activeGoals.forEach(ug => {
      const gLog = todayLog.logs.find(l => l.userGoalId === ug.id);
      const template = storage.getTemplates().find(t => t.id === ug.goalTemplateId);
      if (!gLog || !template) return;
      
      const target = ug.targetValue || template.defaultTarget || 0;
      if (template.type === 'boolean' && gLog.valueBoolean) completed++;
      else if (template.type === 'number' && (gLog.valueNumber || 0) >= target) completed++;
      else if (template.type === 'timer' && (gLog.durationMinutes || 0) >= target) completed++;
    });
    return completed;
  };

  const completed = getCompletionCount();
  const total = activeGoals.length;
  const isPerfect = total > 0 && completed === total;

  useEffect(() => {
    if (isPerfect) {
      setJustFinished(true);
      const timer = setTimeout(() => setJustFinished(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isPerfect]);

  const progressPercent = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div className="pb-24 px-6 pt-12 max-w-md mx-auto min-h-screen relative">
      <header className="mb-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em] mb-1">{formatDateDisplay(todayStr)}</p>
            <h1 className="text-3xl font-black text-zinc-100 tracking-tight">Daily Scorecard</h1>
          </div>
          <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-2xl border border-zinc-800 shadow-xl">
            <Flame size={18} className={stats.currentStreak > 0 ? 'text-orange-500 fill-orange-500' : 'text-zinc-700'} />
            <span className="font-mono font-bold text-lg">{stats.currentStreak}d</span>
          </div>
        </div>
        
        {/* Momentum Meter */}
        <div className="relative h-1 w-full bg-zinc-900 rounded-full overflow-hidden mb-2">
          <div 
            className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out ${isPerfect ? 'bg-emerald-500' : 'bg-red-500'}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-zinc-600">
          <span>Momentum</span>
          <span className={isPerfect ? 'text-emerald-500' : ''}>{completed} of {total} targets met</span>
        </div>
      </header>

      <div className="mb-12">
        <blockquote className="text-zinc-400 text-lg font-medium leading-relaxed italic border-l-2 border-zinc-800 pl-6">
          "{data.quote}"
        </blockquote>
      </div>

      {isItSunday && (
        <button 
          onClick={() => downloadProgressFile(data)}
          className="w-full mb-10 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 p-5 rounded-3xl flex items-center justify-between transition-all active:scale-[0.98] group shadow-2xl"
        >
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-400 group-hover:text-emerald-500 transition-colors">
              <Archive size={20} />
            </div>
            <div className="text-left">
              <div className="text-[10px] uppercase font-black tracking-widest text-zinc-500 mb-0.5">Archive Week</div>
              <div className="text-sm font-bold text-zinc-100">Backup Progress Data</div>
            </div>
          </div>
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-600 group-hover:text-emerald-500 transition-colors">Safety Save</div>
        </button>
      )}

      <section className="space-y-1">
        {activeGoals.length === 0 ? (
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-12 text-center">
            <p className="text-zinc-600 mb-6 font-medium">No active daily targets.</p>
            <a href="#/goals" className="inline-block bg-zinc-100 text-black px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest">Configure Routine</a>
          </div>
        ) : (
          activeGoals.map(ug => {
            const template = storage.getTemplates().find(t => t.id === ug.goalTemplateId)!;
            const log = todayLog?.logs.find(l => l.userGoalId === ug.id);
            const customizedTemplate = { ...template, name: ug.customName || template.name, unit: ug.customUnit || template.unit, icon: ug.customIcon || template.icon };

            if (template.type === 'boolean') return <BooleanCard key={ug.id} userGoal={ug} template={customizedTemplate} log={log} onUpdate={(val) => handleUpdate(ug.id, val)} />;
            if (template.type === 'number') return <NumberCard key={ug.id} userGoal={ug} template={customizedTemplate} log={log} onUpdate={(val) => handleUpdate(ug.id, val)} />;
            if (template.type === 'timer') return <TimerCard key={ug.id} userGoal={ug} template={customizedTemplate} log={log} onUpdate={(val) => handleUpdate(ug.id, val)} />;
            return null;
          })
        )}
      </section>

      <footer className="mt-20 text-center">
        <p className="text-zinc-800 text-[10px] font-black uppercase tracking-[0.4em]">Intensity is vanity. Consistency is sanity.</p>
      </footer>
    </div>
  );
};

export default Home;
