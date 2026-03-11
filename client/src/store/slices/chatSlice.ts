import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Conversation, Message } from '../../types';

const initialState: ChatState = {
    conversations: [],
    currentConversation: null,
    messages: [],
    loading: false,
    error: null,
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        setConversations: (state, action: PayloadAction<Conversation[]>) => {
            state.conversations = action.payload;
        },
        setCurrentConversation: (state, action: PayloadAction<Conversation | null>) => {
            state.currentConversation = action.payload;
        },
        addMessage: (state, action: PayloadAction<Message>) => {
            state.messages.push(action.payload);
        },
        setMessages: (state, action: PayloadAction<Message[]>) => {
            state.messages = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        clearChat: (state) => {
            state.messages = [];
            state.currentConversation = null;
        },
    },
});

export const {
    setConversations,
    setCurrentConversation,
    addMessage,
    setMessages,
    setLoading,
    setError,
    clearChat,
} = chatSlice.actions;

export default chatSlice.reducer;