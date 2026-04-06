import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { Toaster } from "react-hot-toast";

import { store, persistor, useAppSelector } from "./store/store";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ModeSelectionPage from "./pages/ModeSelectionPage";
import VoiceAssistantPage from "./pages/VoiceAssistantPage";

import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/ProtectedRoutes";
import ErrorBoundary from "./components/ErrorBoundary";
import AnviOrb from "./components/AnviOrb";

import ChatPage from "./pages/ChatPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

import Toast from "./components/ui/Toast";

import "./styles/globals.css";


const AppContent: React.FC = () => {
  const theme = useAppSelector((state) => state.ui.theme);
  const toast = useAppSelector((state) => state.ui.toast);
  const token = useAppSelector((state) => state.auth.token);
  const isAuthenticated = !!token;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <>
      {toast && <Toast {...toast} />}

      {/* Global ANVI assistant - Only show when authenticated */}
      {isAuthenticated && <AnviOrb />}

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/mode-selection" element={<ModeSelectionPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route
              path="/voice-assistant"
              element={
                <ErrorBoundary>
                  <VoiceAssistantPage />
                </ErrorBoundary>
              }
            />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <Router
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <AppContent />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1a2332",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.1)",
              },
            }}
          />
        </Router>
      </PersistGate>
    </Provider>
  );
}

export default App;