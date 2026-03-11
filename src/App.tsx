import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { Toaster } from 'react-hot-toast';
import { store, persistor, useAppSelector } from './store/store';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ModeSelectionPage from './pages/ModeSelectionPage';
import VoiceAssistantPage from './pages/VoiceAssistantPage';
import Layout from './components/layout/Layout';
import './styles/globals.css';
import Toast from './components/ui/Toast';
import ProtectedRoute from './components/ProtectedRoutes';
import ChatPage from './pages/ChatPage';
import SettingsPage from './pages/SettingsPage';
import ProfilePage from './pages/ProfilePage';

const AppContent: React.FC = () => {
  const theme = useAppSelector((state) => state.ui.theme);
  const toast = useAppSelector((state) => state.ui.toast);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <>
      {toast && <Toast {...toast} />}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/mode-selection" element={<ModeSelectionPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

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
        <Router>
          <AppContent />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1a2332',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
              },
            }}
          />
        </Router>
      </PersistGate>
    </Provider>
  );
}

export default App;