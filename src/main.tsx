import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { convex } from '@/lib/convex';
import '@/index.css'
import { TopTabbedLayout } from '@/components/layout/TopTabbedLayout'
import { HomePage } from '@/pages/HomePage'
import { DestinationsPage } from '@/pages/DestinationsPage'
import { NavigationPage } from '@/pages/NavigationPage'
import { MapPage } from '@/pages/MapPage'
const queryClient = new QueryClient();
const router = createBrowserRouter([
  {
    element: <TopTabbedLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/destinations", element: <DestinationsPage /> },
      { path: "/navigation", element: <NavigationPage /> },
      { path: "/map", element: <MapPage /> },
    ],
  },
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <ConvexAuthProvider client={convex}>
          <RouterProvider router={router} />
        </ConvexAuthProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
)