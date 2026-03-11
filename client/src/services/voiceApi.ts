import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { VoiceEnrollmentData, VoiceVerificationResult } from '../types';

export const voiceApi = createApi({
    reducerPath: 'voiceApi', // Unique reducer path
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
        enrollVoice: builder.mutation<{ success: boolean }, VoiceEnrollmentData>({
            query: (enrollmentData) => ({
                url: 'voice/enroll',
                method: 'POST',
                body: enrollmentData,
            }),
        }),
        verifyVoice: builder.mutation<VoiceVerificationResult, { phone: string; voiceFeatures: any }>({
            query: (verificationData) => ({
                url: 'voice/verify',
                method: 'POST',
                body: verificationData,
            }),
        }),
        getVoicePrint: builder.query<{ success: boolean; voicePrint: any }, string>({
            query: (userId) => `voice/print/${userId}`,
        }),
        deleteVoicePrint: builder.mutation<{ success: boolean }, string>({
            query: (userId) => ({
                url: `voice/print/${userId}`,
                method: 'DELETE',
            }),
        }),
    }),
});

export const {
    useEnrollVoiceMutation,
    useVerifyVoiceMutation,
    useGetVoicePrintQuery,
    useDeleteVoicePrintMutation
} = voiceApi;