import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { PWAInstallProvider } from './context/PWAInstallContext';
import Home from './pages/Home.jsx'
import Friends from './pages/Friends.jsx'
import Community from './pages/Community.jsx'
import Profile from './pages/Profile.jsx'
import AssistantChat from './pages/AssistantChat.jsx'
import Erro404 from './pages/Erro404.jsx';
import UserForm1 from './pages/UserForm1.jsx';
import UserForm2 from './pages/UserForm2.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import SignUp from './pages/Signup.jsx';
import UserSuccessPage from './pages/UserSuccessPage.jsx';
import ReportGeneration from './pages/ReportGeneration.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import UserChatComponent from './pages/UserChat.jsx';
import ManifestoPage from './pages/ManifestoPage.jsx';

import PWAInstallPrompt from './components/PWAInstallPrompt.jsx';

const AppLayout = () => {
  return (
    <SocketProvider>
      <NotificationsProvider>
        {/* <PWAInstallPrompt /> for suggesting the install to user*/} 
        <Outlet />
      </NotificationsProvider>
    </SocketProvider>
  );
};

let allRoutes = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: "/auth/signup",
        element: <SignUp />,
      },
      {
        path: "/auth/login",
        element: <Login />,
      },
      {
        path: "/user/success",
        element: (
          <ProtectedRoute>
            <UserSuccessPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/home",
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/detail1",
        element: (
          <ProtectedRoute>
            <UserForm1 />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/detail2",
        element: (
          <ProtectedRoute>
            <UserForm2 />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/reportGeneration",
        element: (
          <ProtectedRoute>
            <ReportGeneration />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/friends",
        element: (
          <ProtectedRoute>
            <Friends />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/Explore",
        element: (
          <ProtectedRoute>
            <ExplorePage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/notifications",
        element: (
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/communities",
        element: (
          <ProtectedRoute>
            <Community />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/Manifesto",
        element: (
          <ProtectedRoute>
            <ManifestoPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/profile/:userId",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "/user/assistantChat",
        element: (
          <ProtectedRoute>
            <AssistantChat />
          </ProtectedRoute>
        )
      },
      {
        path: "/user/chat/:userId",
        element: (
          <ProtectedRoute>
            <UserChatComponent />
          </ProtectedRoute>
        ),
      },
      {
        path: "*",
        element: <Erro404 />,
      },
    ]
  }
]);

const container = document.getElementById('root');
// Create the root once and reuse it to avoid "createRoot on an already passed container" warnings
if (!window.__PS_ROOT) {
  window.__PS_ROOT = createRoot(container);
}
window.__PS_ROOT.render(
  <PWAInstallProvider>
    <RouterProvider router={allRoutes} />
  </PWAInstallProvider>
);
