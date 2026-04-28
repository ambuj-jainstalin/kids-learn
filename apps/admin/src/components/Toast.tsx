import React, { createContext, useCallback, useContext, useState } from "react";

interface Toast {
    id: number;
    message: string;
    kind: "success" | "error" | "info";
}

interface ToastContextValue {
    toast: (message: string, kind?: "success" | "error" | "info") => void;
}

const ToastCtx = createContext<ToastContextValue>({ toast: () => { } });

export function useToast() {
    return useContext(ToastCtx);
}

let _nextId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const toast = useCallback((message: string, kind: "success" | "error" | "info" = "info") => {
        const id = _nextId++;
        setToasts((prev) => [...prev, { id, message, kind }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
    }, []);

    const icons = { success: "✅", error: "❌", info: "💬" };

    return (
        <ToastCtx.Provider value={{ toast }}>
            {children}
            <div className="ad-toast-portal">
                {toasts.map((t) => (
                    <div key={t.id} className={`ad-toast ${t.kind}`}>
                        <span>{icons[t.kind]}</span>
                        <span>{t.message}</span>
                        <button
                            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                            style={{ marginLeft: "auto", background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 16, lineHeight: 1 }}
                        >×</button>
                    </div>
                ))}
            </div>
        </ToastCtx.Provider>
    );
}
