
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
}

const ActiveGoalLimitModal: React.FC<ModalProps> = ({ isOpen, onClose, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="bg-zinc-900 w-full rounded-t-3xl p-8 pb-12 animate-slide-up border-t border-zinc-800">
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6"></div>
        <h2 className="text-2xl font-bold text-zinc-100 mb-4">Slow Down</h2>
        <p className="text-zinc-400 mb-8 text-lg leading-relaxed">
          {message}
          <br /><br />
          Keep it small. Consistency is better than intensity.
        </p>
        <button 
          onClick={onClose}
          className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-red-900/20"
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export default ActiveGoalLimitModal;
