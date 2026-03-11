// User Types
export interface User {
    id: string;
    name: string;
    phone: string;
    isVoiceEnrolled: boolean;
    voicePrintId?: string;
    preferences: UserPreferences;
    createdAt: string;
    lastActive: string;
}

export interface UserPreferences {
    theme: 'dark' | 'light';
    voiceSpeed: number;
    voicePitch: number;
    wakeWord: string;
    offlineCapabilities: string[];
}

// Auth Types
export interface LoginCredentials {
    phone: string;
    password: string;
}

export interface VoiceLoginCredentials {
    phone: string;
    voiceFeatures: VoiceFeatures;
}

export interface RegisterData {
    name: string;
    phone: string;
    password: string;
    confirmPassword?: string; // Make it optional
}

export interface AuthResponse {
    success: boolean;
    token: string;
    user: User;
}

// Voice Types
export interface VoiceFeatures {
    mfcc: number[];
    pitch: number;
    energy: number;
    zeroCrossingRate: number;
    timestamp?: number;
}

export interface AudioSample {
    audioBuffer: ArrayBuffer | string; // Accept both
    timestamp: Date | string;
    quality: number;
    duration?: number;
}

export interface VoiceEnrollmentData {
    phone: string;
    name: string;
    voiceFeatures: VoiceFeatures;
    samples: AudioSample[];
    password?: string; // Add password as optional for enrollment
}

export interface VoiceVerificationResult {
    success: boolean;
    confidence: number;
    message: string;
    threshold?: number;
}

// Message Types
export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    offline?: boolean;
    confidence?: number;
}

export interface Conversation {
    id: string;
    userId: string;
    mode: 'chat' | 'voice';
    messages: Message[];
    startedAt: Date;
    endedAt?: Date;
    offline?: boolean;
}

// AI Types
export interface AIRequest {
    message: string;
    mode?: 'chat' | 'voice';
    context?: Message[];
}

export interface AIResponse {
    success: boolean;
    response: string;
    mode: 'chat' | 'voice';
    offline: boolean;
    wakeWordDetected?: boolean;
    confidence?: number;
}

// API Error Types
export interface APIError {
    success: false;
    message: string;
    status?: number;
    errors?: Record<string, string[]>;
}

// Component Props Types
export interface ProtectedRouteProps {
    children?: React.ReactNode;
}

export interface VoiceVisualizerProps {
    isListening: boolean;
    volume?: number;
    className?: string;
}

export interface MessageBubbleProps {
    message: Message;
    isLast?: boolean;
}

// Store Types
export interface RootState {
    auth: AuthState;
    chat: ChatState;
    voice: VoiceState;
    ui: UIState;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

export interface ChatState {
    conversations: Conversation[];
    currentConversation: Conversation | null;
    messages: Message[];
    loading: boolean;
    error: string | null;
}

export interface VoiceState {
    isListening: boolean;
    isWakeWordDetected: boolean;
    transcript: string;
    confidence: number | null;
    error: string | null;
    isAwake: boolean;
    audioBuffer?: ArrayBuffer | null;
}

export interface UIState {
    theme: 'dark' | 'light';
    sidebarOpen: boolean;
    modalOpen: boolean;
    modalType: string | null;
    toast: Toast | null;
}

export interface Toast {
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    duration?: number;
}