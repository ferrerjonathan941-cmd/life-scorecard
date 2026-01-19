
import React, { useState } from 'react';
import { UserGoal, GoalTemplate } from '../types';
import { IconRenderer, AVAILABLE_ICONS } from './IconRenderer';

interface EditGoalModalProps {
  userGoal: UserGoal;
  template: GoalTemplate;
  onClose: () => void;
  onSave: (updates: Partial<UserGoal>) => void;
}

const EditGoalModal: React.FC<EditGoalModalProps> = ({ userGoal, template, onClose, onSave }) => {
  const [name, setName] = useState(userGoal.customName || template.name);
  const [target, setTarget] = useState(userGoal.targetValue || template.defaultTarget || 0);
  const [unit, setUnit] = useState(userGoal.customUnit || template.unit || '');
  const [icon, setIcon] = useState(userGoal.customIcon || template.icon);

  const handleSave = () => {
    onSave({
      customName: name,
      targetValue: target,
      customUnit: unit,
      customIcon: icon,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="bg-zinc-900 w-full rounded-t-3xl p-8 pb-12 animate-slide-up max-w-md mx-auto border-t border-zinc-800">
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6"></div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-zinc-100">Edit Goal</h2>
          <button onClick={onClose} className="text-zinc-500 font-bold hover:text-red-500">✕</button>
        </div>

        <div className="space-y-6 mb-8 overflow-y-auto max-h-[60vh] pr-2">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Goal Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 p-4 rounded-xl font-semibold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Icon</label>
            <div className="grid grid-cols-6 gap-2 bg-zinc-800/50 p-3 rounded-xl border border-zinc-700">
              {AVAILABLE_ICONS.map(iconName => (
                <button 
                  key={iconName}
                  onClick={() => setIcon(iconName)}
                  className={`flex items-center justify-center p-2 rounded-lg transition-all ${icon === iconName ? 'bg-red-600 shadow-lg shadow-red-900/20' : 'bg-zinc-800 hover:bg-zinc-700'}`}
                >
                  <IconRenderer name={iconName} className={icon === iconName ? 'text-white' : 'text-zinc-500'} size={20} />
                </button>
              ))}
            </div>
          </div>

          {(template.type === 'number' || template.type === 'timer') && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Target</label>
                  <input 
                    type="number" 
                    value={target} 
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="w-full bg-zinc-800 border border-zinc-700 p-4 rounded-xl font-semibold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Unit</label>
                  <input 
                    type="text" 
                    value={unit} 
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-700 p-4 rounded-xl font-semibold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>
              <div className="flex space-x-2 pt-2">
                {[60, 90, 120, 180].map(val => (
                  <button 
                    key={val}
                    onClick={() => setTarget(val)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${target === val ? 'bg-red-600 border-red-600 text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <button 
          onClick={handleSave}
          className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-red-900/20"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default EditGoalModal;
