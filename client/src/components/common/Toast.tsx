import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success', onClose }) => {
  const getStyles = () => {
    switch (type) {
      case 'error':
        return 'bg-red-50 text-red-800 border-red-200';
      case 'info':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'success':
      default:
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'error':
        return <AlertCircle className="text-red-500" size={18} />;
      case 'info':
        return <Info className="text-blue-500" size={18} />;
      case 'success':
      default:
        return <CheckCircle2 className="text-emerald-500" size={18} />;
    }
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all ${getStyles()}`}>
      {getIcon()}
      <p className="text-sm font-medium">{message}</p>
      <button onClick={onClose} className="ml-2 rounded-full p-1 opacity-70 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;
