import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AuthResponse, LoginCredentials, RegisterData, VoiceLoginCredentials, VoiceEnrollmentData } from '../types';

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: fetchBaseQuery({
        baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('token');
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    endpoints: (builder) => ({
        login: builder.mutation<AuthResponse, LoginCredentials>({
            query: (credentials) => ({
                url: 'auth/login',
                method: 'POST',
                body: credentials,
            }),
        }),

        register: builder.mutation<AuthResponse, RegisterData>({
            query: (userData) => ({
                url: 'auth/register',
                method: 'POST',
                body: userData,
            }),
        }),

        completeRegistration: builder.mutation<AuthResponse, VoiceEnrollmentData>({
            query: (data) => ({
                url: 'auth/complete-registration',
                method: 'POST',
                body: data,
            }),
        }),

        voiceLogin: builder.mutation<AuthResponse, VoiceLoginCredentials>({
            query: (voiceData) => ({
                url: 'auth/voice-login',
                method: 'POST',
                body: voiceData,
            }),
        }),

        enrollVoice: builder.mutation<{ success: boolean }, VoiceEnrollmentData>({
            query: (enrollmentData) => ({
                url: 'auth/voice/enroll',
                method: 'POST',
                body: enrollmentData,
            }),
        }),

        verifyVoice: builder.mutation<{ success: boolean; confidence: number }, { phone: string; voiceFeatures: any }>({
            query: (verificationData) => ({
                url: 'auth/voice/verify',
                method: 'POST',
                body: verificationData,
            }),
        }),
    }),
});

export const {
    useLoginMutation,
    useRegisterMutation,
    useCompleteRegistrationMutation,
    useVoiceLoginMutation,
    useEnrollVoiceMutation,
    useVerifyVoiceMutation,
} = authApi;