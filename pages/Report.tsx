
import React, { useState } from 'react';
import { storage } from '../lib/storage';
import { getPastDateStrings, formatDateDisplay, downloadProgressFile } from '../lib/utils';
import { Download, Upload, Trash2, ShieldCheck, Trophy, Calendar } from 'lucide-react';

const Report: React.FC = () => {
  const [data, setData] = useState(storage.getData());
  const [showSettings, setShowSettings] = useState(false);
  const past7 = getPastDateStrings(7);
  const templates = storage.getTemplates();
  const activeGoalIds = data.userGoals.filter(g => g.isActive).map(g => g.id);
  const stats = storage.getAllTimeStats(data);

  const getDayScore = (dateStr: string) => {
    const log = data.dailyLogs[dateStr];
    if (!log || activeGoalIds.length === 0) return { score: 0, completed: 0, total: activeGoalIds.length };
    
    let completed = 0;
    activeGoalIds.forEach(ugId => {
      const ug = data.userGoals.find(g => g.id === ugId)!;
      const gLog = log.logs.find(l => l.userGoalId === ugId);
      const template = templates.find(t => t.id === ug.goalTemplateId)!;
      if (!gLog) return;

      const target = ug.targetValue || template.defaultTarget || 0;
      if (template.type === 'boolean' && gLog.valueBoolean) completed++;
      else if (template.type === 'number' && (gLog.valueNumber || 0) >= target) completed++;
      else if (template.type === 'timer' && (gLog.durationMinutes || 0) >= target) completed++;
    });

    return { 
      score: completed / activeGoalIds.length, 
      completed, 
      total: activeGoalIds.length 
    };
  };

  const dayScores = past7.map(d => getDayScore(d));
  const avg = dayScores.reduce((acc, curr) => acc + curr.score, 0) / 7;

  const handleExport = () => {
    downloadProgressFile(data);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = storage.importData(event.target?.result as string);
      if (result.success) {
        setData(result.data);
        alert("Data imported successfully!");
      } else {
        alert(result.message);
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset ALL data? This cannot be undone.")) {
      const newData = storage.resetData();
      setData(newData);
      alert("All data cleared.");
    }
  };

  return (
    <div className="pb-32 px-6 pt-8 max-w-md mx-auto min-h-screen">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-100">Performance</h1>
          <p className="text-zinc-500 font-medium">Tracking your journey</p>
        </div>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="bg-zinc-900 p-2 rounded-xl text-zinc-500 hover:text-red-500 border border-zinc-800"
        >
          {showSettings ? 'Back' : 'Settings'}
        </button>
      </header>

      {!showSettings ? (
        <>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl">
              <div className="flex items-center space-x-2 text-zinc-500 mb-1">
                <ShieldCheck size={14} className="text-red-500" />
                <p className="text-[10px] font-bold uppercase tracking-tighter">7d Average</p>
              </div>
              <div className="text-3xl font-extrabold text-red-500">{(avg * 100).toFixed(0)}%</div>
            </div>
            <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl">
              <div className="flex items-center space-x-2 text-zinc-500 mb-1">
                <Trophy size={14} className="text-red-500" />
                <p className="text-[10px] font-bold uppercase tracking-tighter">Best Streak</p>
              </div>
              <div className="text-3xl font-extrabold text-red-500">{stats.longestStreak}d</div>
            </div>
          </div>

          <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 mb-8 flex justify-around">
            <div className="text-center">
              <div className="text-zinc-500 text-[10px] uppercase font-bold">Total Logs</div>
              <div className="text-xl font-bold text-zinc-100">{stats.totalDays}</div>
            </div>
            <div className="text-center">
              <div className="text-zinc-500 text-[10px] uppercase font-bold">Current Streak</div>
              <div className="text-xl font-bold text-zinc-100">{stats.currentStreak}d</div>
            </div>
          </div>

          <section className="bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl overflow-hidden">
            <div className="bg-zinc-800/30 p-4 border-b border-zinc-800 flex items-center space-x-2">
              <Calendar size={14} className="text-zinc-500" />
              <h2 className="text-xs font-bold uppercase text-zinc-400">Weekly Breakdown</h2>
            </div>
            {past7.map((dateStr, idx) => {
              const { completed, total, score } = dayScores[idx];
              return (
                <div key={dateStr} className={`p-4 flex items-center justify-between ${idx !== 6 ? 'border-b border-zinc-800' : ''}`}>
                  <div className="flex flex-col">
                    <span className="font-semibold text-zinc-100">{formatDateDisplay(dateStr)}</span>
                    <div className="flex space-x-1 mt-1">
                      {Array.from({ length: Math.max(1, total) }).map((_, i) => (
                        <div 
                          key={i} 
                          className={`w-2 h-2 rounded-full ${total === 0 ? 'bg-zinc-900' : (i < completed ? 'bg-red-500 shadow-sm shadow-red-500/50' : 'bg-zinc-800')}`}
                        ></div>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-600 text-sm font-medium mr-2">{total === 0 ? '-' : `${completed}/${total}`}</span>
                    <span className={`font-bold ${score === 1 && total > 0 ? 'text-red-400' : 'text-zinc-100'}`}>
                      {total === 0 ? 'N/A' : `${(score * 100).toFixed(0)}%`}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        </>
      ) : (
        <section className="space-y-6">
          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
            <h2 className="font-bold text-zinc-100 mb-4">Data Management</h2>
            <p className="text-sm text-zinc-500 mb-6">Backup your progress or move it to another device. For 3-month goals, we recommend weekly backups.</p>
            
            <div className="space-y-3">
              <button 
                onClick={handleExport}
                className="w-full flex items-center justify-center space-x-3 bg-zinc-800 hover:bg-zinc-700 p-4 rounded-xl text-zinc-100 font-bold transition-all"
              >
                <Download size={18} />
                <span>Export Progress (JSON)</span>
              </button>

              <label className="w-full flex items-center justify-center space-x-3 bg-zinc-800 hover:bg-zinc-700 p-4 rounded-xl text-zinc-100 font-bold transition-all cursor-pointer">
                <Upload size={18} />
                <span>Import Backup</span>
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
              </label>
            </div>
          </div>

          <div className="bg-red-950/10 p-6 rounded-2xl border border-red-900/20">
            <h2 className="font-bold text-red-500 mb-2">Danger Zone</h2>
            <p className="text-xs text-red-900/60 mb-4 uppercase font-bold tracking-widest">Permanent Actions</p>
            <button 
              onClick={handleReset}
              className="w-full flex items-center justify-center space-x-3 bg-red-900/20 hover:bg-red-900/30 p-4 rounded-xl text-red-500 font-bold transition-all border border-red-900/30"
            >
              <Trash2 size={18} />
              <span>Reset All Data</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Report;
