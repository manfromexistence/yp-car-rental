import React from "react";
import ReactDOM from "react-dom/client";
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

const roots = new WeakMap<HTMLElement, any>();

export function mountAdmin(container: HTMLElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          if (failureCount >= 0 && process.env.NODE_ENV === "development") return false;
          if (failureCount > 3 && process.env.NODE_ENV === "production") return false;
          return true;
        },
        refetchOnWindowFocus: process.env.NODE_ENV === "production",
        staleTime: 10 * 1000,
      },
      mutations: {
        onError: (error) => {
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

  const router = createRouter({
    routeTree,
    context: { queryClient },
    basepath: "/admin",
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  let root = roots.get(container);
  if (!root) {
    root = ReactDOM.createRoot(container);
    roots.set(container, root);
  }
  root.render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <FontProvider>
            <DirectionProvider>
              <RouterProvider router={router} />
            </DirectionProvider>
          </FontProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </React.StrictMode>
  );

  return () => {
    setTimeout(() => {
      root.unmount();
      roots.delete(container);
    }, 0);
  };
}
