import React, { createContext, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const showNotification = (message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random();
    setNotifications((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      {/* Toast Render Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded border text-xs shadow-sm bg-white ${
              n.type === 'success'
                ? 'border-[#2E6B45] text-[#245438]'
                : n.type === 'error'
                ? 'border-[#D64545] text-[#D64545]'
                : 'border-[#E0E0E0] text-[#222222]'
            }`}
          >
            {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#2E6B45] shrink-0 mt-0.5" />}
            {n.type === 'error' && <AlertCircle className="w-4 h-4 text-[#D64545] shrink-0 mt-0.5" />}
            {n.type === 'info' && <Info className="w-4 h-4 text-[#666666] shrink-0 mt-0.5" />}
            <div className="flex-1 font-medium leading-normal">{n.message}</div>
            <button
              onClick={() => removeNotification(n.id)}
              className="text-[#666666] hover:text-[#222222]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
