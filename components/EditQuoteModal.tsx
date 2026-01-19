
import React, { useState } from 'react';

interface EditQuoteModalProps {
  currentQuote: string;
  onClose: () => void;
  onSave: (newQuote: string) => void;
}

const EditQuoteModal: React.FC<EditQuoteModalProps> = ({ currentQuote, onClose, onSave }) => {
  const [quote, setQuote] = useState(currentQuote);

  const handleSave = () => {
    if (quote.trim()) {
      onSave(quote.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="bg-zinc-900 w-full rounded-t-3xl p-8 pb-12 animate-slide-up max-w-md mx-auto border-t border-zinc-800">
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-6"></div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-zinc-100">Edit Quote</h2>
          <button onClick={onClose} className="text-zinc-500 font-bold hover:text-red-500">✕</button>
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Your Daily Mantra</label>
            <textarea 
              rows={3}
              value={quote} 
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Enter something motivating..."
              className="w-full bg-zinc-800 border border-zinc-700 p-4 rounded-xl font-semibold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
            />
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-red-900/20"
        >
          Update Quote
        </button>
      </div>
    </div>
  );
};

export default EditQuoteModal;
