import { createPortal } from "react-dom";
import { useEffect, useState } from "react";

const ToastPortal = () => {
  const [toasts, setToasts] = useState([]);
  const root = document.getElementById("toast-root");

  // Show a toast
  const addToast = (toast) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, ...toast }]);

    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 4000);
  };

  // Allow other components to trigger toasts
  useEffect(() => {
    window.showToast = addToast;
  }, []);

  if (!root) return null;

  return createPortal(
    <div className="fixed bottom-4 right-4 flex flex-col gap-3 z-9999">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`min-w-[250px] max-w-[300px] px-4 py-3 rounded-lg shadow-lg text-white 
            ${toast.type === "error" ? "bg-red-600" : "bg-gray-800"} 
            animate-fade-in-up`}
        >
          <p className="font-semibold">{toast.title}</p>
          {toast.message && (
            <p className="text-sm text-gray-200 mt-1">{toast.message}</p>
          )}
        </div>
      ))}
    </div>,
    root
  );
};

export default ToastPortal;
