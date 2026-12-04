// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { App } from './App';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { WorkDetailPage } from './pages/WorkDetailPage';
import { CraftPage } from './pages/CraftPage';
import { LabPage } from './pages/LabPage';
import { ContactPage } from './pages/ContactPage';
import './styles/globals.css';

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <App />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'work', element: <WorkPage /> },
        { path: 'work/:slug', element: <WorkDetailPage /> },
        { path: 'craft', element: <CraftPage /> },
        { path: 'lab', element: <LabPage /> },
        { path: 'contact', element: <ContactPage /> },
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  }
);

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>
  );
}
