import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { VoiceState } from '../../types';

const initialState: VoiceState = {
    isListening: false,
    isWakeWordDetected: false,
    transcript: '',
    confidence: null,
    error: null,
    isAwake: false,
    audioBuffer: null,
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
        },
        setAudioBuffer: (state, action: PayloadAction<ArrayBuffer | null>) => {
            state.audioBuffer = action.payload;
        },
        resetVoice: (state) => {
            state.isListening = false;
            state.isWakeWordDetected = false;
            state.transcript = '';
            state.confidence = null;
            state.error = null;
            state.isAwake = false;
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
    resetVoice,
} = voiceSlice.actions;

export default voiceSlice.reducer;