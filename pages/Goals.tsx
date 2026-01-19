
import React, { useState } from 'react';
import { storage } from '../lib/storage';
import { UserGoal, GoalTemplate } from '../types';
import ActiveGoalLimitModal from '../components/ActiveGoalLimitModal';
import EditGoalModal from '../components/EditGoalModal';
import EditQuoteModal from '../components/EditQuoteModal';
import { IconRenderer } from '../components/IconRenderer';
import { Quote } from 'lucide-react';

const Goals: React.FC = () => {
  const [data, setData] = useState(storage.getData());
  const [modal, setModal] = useState<{ open: boolean, msg: string }>({ open: false, msg: '' });
  const [editingGoal, setEditingGoal] = useState<{ userGoal: UserGoal, template: GoalTemplate } | null>(null);
  const [isEditingQuote, setIsEditingQuote] = useState(false);
  
  const status = storage.getConsistencyStatus(data);
  const templates = storage.getTemplates();
  const userGoals = data.userGoals;

  const handleToggle = (templateId: string) => {
    const result = storage.toggleGoal(templateId);
    if (!result.success) {
      setModal({ open: true, msg: result.message || '' });
    } else {
      setData(storage.getData());
    }
  };

  const handleSaveEdit = (updates: Partial<UserGoal>) => {
    if (editingGoal) {
      const newData = storage.updateUserGoal(editingGoal.userGoal.id, updates);
      setData(newData);
    }
  };

  const handleSaveQuote = (newQuote: string) => {
    const newData = storage.updateQuote(newQuote);
    setData(newData);
  };

  return (
    <div className="pb-32 px-6 pt-8 max-w-md mx-auto min-h-screen">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-zinc-100">Life Design</h1>
        <p className="text-zinc-500 font-medium">Active: <span className="text-red-500">{status.currentActive}</span> / {status.maxGoals} Allowed</p>
      </header>

      {status.isWeek1 && (
        <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-4 mb-8 text-red-400 text-sm">
          <strong className="text-red-500">Week 1:</strong> Focused on 2 core habits. Reach day 10 consistency to unlock more slots.
        </div>
      )}

      <section className="mb-10">
        <h2 className="text-xl font-bold text-zinc-100 mb-4">Your Active Stack</h2>
        <div className="space-y-3">
          {userGoals.filter(g => g.isActive).length === 0 ? (
            <p className="text-zinc-600 italic">No goals active right now.</p>
          ) : (
            userGoals.filter(g => g.isActive).map(ug => {
              const template = templates.find(t => t.id === ug.goalTemplateId)!;
              const name = ug.customName || template.name;
              const icon = ug.customIcon || template.icon;

              return (
                <div key={ug.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex items-center justify-between shadow-lg">
                  <div className="flex items-center space-x-3">
                    <IconRenderer name={icon} />
                    <span className="font-semibold text-zinc-100">{name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => setEditingGoal({ userGoal: ug, template })}
                      className="text-red-500 text-sm font-bold bg-red-950/20 px-3 py-1.5 rounded-lg"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleToggle(template.id)} className="text-zinc-500 text-sm font-bold px-1 hover:text-red-400">Pause</button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-xl font-bold text-zinc-100 mb-4">Goal Library</h2>
        <div className="grid grid-cols-1 gap-3">
          {templates.map(t => {
            const isUserGoal = userGoals.find(ug => ug.goalTemplateId === t.id && ug.isActive);
            if (isUserGoal) return null;

            return (
              <button 
                key={t.id}
                onClick={() => handleToggle(t.id)}
                className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex items-center justify-between text-left active:bg-zinc-800 transition-colors shadow-lg"
              >
                <div className="flex items-center space-x-3">
                  <IconRenderer name={t.icon} />
                  <div>
                    <span className="font-semibold block text-zinc-100">{t.name}</span>
                    <span className="text-xs text-zinc-500 capitalize">{t.type}</span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-red-950/20 flex items-center justify-center text-red-500 font-extrabold">+</div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-12 mb-4 border-t border-zinc-900 pt-8 flex justify-center">
        <button 
          onClick={() => setIsEditingQuote(true)}
          className="flex items-center space-x-2 bg-zinc-900 px-4 py-2 rounded-xl text-zinc-500 text-xs font-bold uppercase tracking-widest hover:bg-zinc-800 border border-zinc-800 transition-all"
        >
          <Quote size={12} />
          <span>Edit Home Quote</span>
        </button>
      </div>

      <ActiveGoalLimitModal 
        isOpen={modal.open} 
        onClose={() => setModal({ open: false, msg: '' })} 
        message={modal.msg} 
      />

      {editingGoal && (
        <EditGoalModal 
          userGoal={editingGoal.userGoal} 
          template={editingGoal.template} 
          onClose={() => setEditingGoal(null)} 
          onSave={handleSaveEdit}
        />
      )}

      {isEditingQuote && (
        <EditQuoteModal 
          currentQuote={data.quote}
          onClose={() => setIsEditingQuote(false)}
          onSave={handleSaveQuote}
        />
      )}
    </div>
  );
};

export default Goals;
