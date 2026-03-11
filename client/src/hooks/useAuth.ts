import { useAppSelector } from '../store/store';

interface UseAuthReturn {
    user: {
        id: string;
        name: string;
        phone: string;
        isVoiceEnrolled: boolean;
        preferences: {
            theme: 'dark' | 'light';
            voiceSpeed: number;
            voicePitch: number;
            wakeWord: string;
            offlineCapabilities: string[];
        };
        createdAt: string;
        lastActive: string;
    } | null;
    isAuthenticated: boolean;
    token: string | null;
    loading: boolean;
    error: string | null;
}

export const useAuth = (): UseAuthReturn => {
    const user = useAppSelector((state) => state.auth.user);
    const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
    const token = useAppSelector((state) => state.auth.token);
    const loading = useAppSelector((state) => state.auth.loading);
    const error = useAppSelector((state) => state.auth.error);

    return {
        user,
        isAuthenticated,
        token,
        loading,
        error,
    };
};

export default useAuth;