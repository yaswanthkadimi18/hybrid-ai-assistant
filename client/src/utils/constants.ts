export const WAKE_WORDS = ['hey anvi', 'hello anvi', 'anvi'];
export const DEFAULT_WAKE_WORD = 'hey anvi';

export const VOICE_SPEED_OPTIONS = {
    slow: 0.75,
    normal: 1.0,
    fast: 1.25,
    faster: 1.5,
};

export const VOICE_PITCH_OPTIONS = {
    low: 0.8,
    normal: 1.0,
    high: 1.2,
};

export const APP_ROUTES = {
    LOGIN: '/login',
    REGISTER: '/register',
    MODE_SELECTION: '/mode-selection',
    CHAT: '/chat',
    VOICE_ASSISTANT: '/voice-assistant',
    SETTINGS: '/settings',
    PROFILE: '/profile',
};

export const STORAGE_KEYS = {
    TOKEN: 'token',
    USER: 'user',
    CHAT_HISTORY: 'chat-history',
    VOICE_CONVERSATION: 'voice-conversation',
    THEME: 'theme',
};

export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        VOICE_LOGIN: '/auth/voice-login',
    },
    VOICE: {
        ENROLL: '/voice/enroll',
        VERIFY: '/voice/verify',
    },
    AI: {
        CHAT: '/ai/chat',
        HISTORY: '/ai/history',
    },
};