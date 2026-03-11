import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AIRequest, AIResponse } from '../types';

export const aiApi = createApi({
    reducerPath: 'aiApi', // Unique reducer path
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
        sendMessage: builder.mutation<AIResponse, AIRequest>({
            query: (messageData) => ({
                url: 'ai/chat',
                method: 'POST',
                body: messageData,
            }),
        }),
        getHistory: builder.query<{ success: boolean; conversations: any[] }, string>({
            query: (mode) => `ai/history?mode=${mode}`,
        }),
    }),
});

export const { useSendMessageMutation, useGetHistoryQuery } = aiApi;