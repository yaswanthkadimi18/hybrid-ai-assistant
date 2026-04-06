import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { VoiceState } from '../../types';

export interface Command {
    id?: string;
    command: string;
    timestamp: string;
    status: 'processing' | 'completed' | 'failed';
    response?: string;
}

interface ExtendedVoiceState extends VoiceState {
    commands: Command[];
    assistantText: string;
    isSleeping: boolean;
}

const initialState: ExtendedVoiceState = {
    isListening: false,
    isWakeWordDetected: false,
    transcript: '',
    confidence: null,
    error: null,
    isAwake: false,
    audioBuffer: null,
    commands: [],
    assistantText: '',
    isSleeping: false,
};

const voiceSlice = createSlice({
    name: 'voice',
    initialState,
    reducers: {
        setIsListening: (state, action: PayloadAction<boolean>) => {
            state.isListening = action.payload;
        },
        setIsWakeWordDetected: (state, action: PayloadAction<boolean>) => {
            state.isWakeWordDetected = action.payload;
        },
        setTranscript: (state, action: PayloadAction<string>) => {
            state.transcript = action.payload;
        },
        setConfidence: (state, action: PayloadAction<number | null>) => {
            state.confidence = action.payload;
        },
        setVoiceError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setIsAwake: (state, action: PayloadAction<boolean>) => {
            state.isAwake = action.payload;
            if (action.payload) {
                state.isSleeping = false;
            }
        },
        setAudioBuffer: (state, action: PayloadAction<ArrayBuffer | null>) => {
            state.audioBuffer = action.payload;
        },
        setAssistantText: (state, action: PayloadAction<string>) => {
            state.assistantText = action.payload;
        },
        setIsSleeping: (state, action: PayloadAction<boolean>) => {
            state.isSleeping = action.payload;
            if (action.payload) {
                state.isAwake = false;
                state.assistantText = '';
            }
        },
        saveCommand: (state, action: PayloadAction<Command>) => {
            state.commands = [action.payload, ...state.commands].slice(0, 50); // Keep last 50 commands
        },
        clearSessionCommands: (state) => {
            state.commands = [];
        },
        resetVoice: (state) => {
            state.isListening = false;
            state.isWakeWordDetected = false;
            state.transcript = '';
            state.confidence = null;
            state.error = null;
            state.isAwake = false;
            state.assistantText = '';
            state.isSleeping = false;
        },
    },
});

export const {
    setIsListening,
    setIsWakeWordDetected,
    setTranscript,
    setConfidence,
    setVoiceError,
    setIsAwake,
    setAudioBuffer,
    setAssistantText,
    setIsSleeping,
    saveCommand,
    clearSessionCommands,
    resetVoice,
} = voiceSlice.actions;

export default voiceSlice.reducer;