'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { startSync } from '@/store/sync';

interface AuthContextValue {
  clerkConfigured: boolean;
  isDemoMode: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  clerkConfigured: false,
  isDemoMode: true,
});

export function useYpAuth() {
  return useContext(AuthContext);
}

function ToastHost() {
  const activeToast = useAppStore((s) => s.activeToast);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed bottom-20 left-1/2 z-[120] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 md:bottom-6"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {activeToast && (
          <motion.div
            key={activeToast.id}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#E6ECF5] bg-[#0B1F4B] px-4 py-3 text-white shadow-xl"
          >
            <div className="mt-0.5 shrink-0">
              {activeToast.variant === 'error' ? (
                <AlertCircle className="h-4.5 w-4.5 text-[#EF4444]" />
              ) : activeToast.variant === 'info' ? (
                <Info className="h-4.5 w-4.5 text-[#60A5FA]" />
              ) : (
                <CheckCircle2 className="h-4.5 w-4.5 text-[#10B981]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{activeToast.title}</p>
              {activeToast.description && (
                <p className="mt-0.5 text-xs text-slate-300 leading-snug">{activeToast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const stop = startSync();
    return stop;
  }, []);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const authValue = useMemo<AuthContextValue>(() => {
    const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
    const clerkConfigured = Boolean(key && key.startsWith('pk_'));
    return {
      clerkConfigured,
      isDemoMode: !clerkConfigured,
    };
  }, []);

  return (
    <AuthContext.Provider value={authValue}>
      <QueryClientProvider client={queryClient}>
        {children}
        <ToastHost />
      </QueryClientProvider>
    </AuthContext.Provider>
  );
}
