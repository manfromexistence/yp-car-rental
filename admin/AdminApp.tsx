import React, { useMemo } from "react";
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAuthStore } from "@admin/stores/auth-store";
import { handleServerError } from "@admin/lib/handle-server-error";
import { DirectionProvider } from "@admin/context/direction-provider";
import { FontProvider } from "@admin/context/font-provider";
import { ThemeProvider } from "@admin/context/theme-provider";
import { routeTree } from "@admin/routeTree.gen";
import "@admin/styles/index.css";

export default function AdminApp() {
  const queryClient = useMemo(() => {
    return new QueryClient({
      defaultOptions: {
        queries: {
          retry: (failureCount: number) => {
            if (failureCount >= 0 && process.env.NODE_ENV === "development") return false;
            if (failureCount > 3 && process.env.NODE_ENV === "production") return false;
            return true;
          },
          refetchOnWindowFocus: process.env.NODE_ENV === "production",
          staleTime: 10 * 1000,
        },
        mutations: {
          onError: (error: any) => {
            handleServerError(error);
          },
        },
      },
      queryCache: new QueryCache({
        onError: (error: any) => {
          if (error?.response?.status === 401) {
            toast.error("Session expired!");
            useAuthStore.getState().auth.reset();
          }
          if (error?.response?.status === 500) {
            toast.error("Internal Server Error!");
          }
        },
      }),
    });
  }, []);

  const router = useMemo(() => {
    return createRouter({
      routeTree,
      context: { queryClient },
      basepath: "/admin-legacy",
      defaultPreload: "intent",
      defaultPreloadStaleTime: 0,
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <FontProvider>
          <DirectionProvider>
            <RouterProvider router={router} />
          </DirectionProvider>
        </FontProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
