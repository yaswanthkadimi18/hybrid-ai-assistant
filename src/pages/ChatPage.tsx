import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    PaperAirplaneIcon,
    ArrowLeftIcon,
    TrashIcon,
    WifiIcon,
    SignalSlashIcon
} from '@heroicons/react/24/outline';
import { useSendMessageMutation, useGetHistoryQuery } from '../services/aiApi';
import { useAppSelector, useAppDispatch } from '../store/store';
import { showToast } from '../store/slices/uiSlice';
import { Message } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MessageBubble from '../components/chat/MessageBubble';

const STORAGE_KEY = 'chat-conversation';

const ChatPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);

    const [messages, setMessages] = useState<Message[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const initialLoadRef = useRef(true);

    const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
    const { data: history, isLoading: isLoadingHistory } = useGetHistoryQuery('chat');

    // Monitor online status
    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Load messages only on initial mount
    useEffect(() => {
        if (!initialLoadRef.current) return;

        // First try to load from API history
        if (history?.success && history.conversations?.length > 0) {
            const lastConversation = history.conversations[0];
            setMessages(lastConversation.messages || []);
            initialLoadRef.current = false;
        } else {
            // Fallback to localStorage
            const savedMessages = localStorage.getItem(STORAGE_KEY);
            if (savedMessages) {
                try {
                    const parsed = JSON.parse(savedMessages);
                    // Convert string dates back to Date objects
                    const messagesWithDates = parsed.map((msg: any) => ({
                        ...msg,
                        timestamp: new Date(msg.timestamp)
                    }));
                    setMessages(messagesWithDates);
                } catch (error) {
                    console.error('Failed to load conversation:', error);
                }
            }
            initialLoadRef.current = false;
        }
    }, [history]);

    // Save messages to localStorage whenever they change
    useEffect(() => {
        if (!initialLoadRef.current && messages.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || isSending) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: inputMessage,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');

        try {
            const response = await sendMessage({
                message: inputMessage,
                mode: 'chat',
                context: messages.slice(-5),
            }).unwrap();

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response.response,
                timestamp: new Date(),
                offline: response.offline,
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            dispatch(showToast({
                type: 'error',
                message: 'Failed to send message',
            }));
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const clearConversation = () => {
        setMessages([]);
        // Clear from localStorage
        localStorage.removeItem(STORAGE_KEY);
        // Also clear from any other storage if needed
        dispatch(showToast({
            type: 'success',
            message: 'Conversation cleared',
        }));
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-[#000000] via-[#0a0a0a] to-[#121212]">
            {/* Fixed Header */}
            <header className="glass-card m-4 p-4 rounded-lg border border-[#2d2d2d] flex-shrink-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<ArrowLeftIcon className="w-5 h-5" />}
                            onClick={() => navigate('/mode-selection')}
                        >
                            Back
                        </Button>
                        <h1 className="text-2xl font-bold text-white">Text Chat</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Online Status */}
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isOnline ? 'badge-success' : 'badge-warning'}`}>
                            {isOnline ? <WifiIcon className="w-4 h-4" /> : <SignalSlashIcon className="w-4 h-4" />}
                            <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
                        </div>

                        {/* Clear Chat Button */}
                        {messages.length > 0 && (
                            <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<TrashIcon className="w-4 h-4" />}
                                onClick={clearConversation}
                            >
                                Clear Chat
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            {/* Scrollable Messages Area */}
            <div className="flex-1 overflow-hidden px-4">
                <Card variant="glass" className="h-full flex flex-col border border-[#2d2d2d]">
                    <div
                        ref={messagesContainerRef}
                        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
                    >
                        {isLoadingHistory ? (
                            <div className="h-full flex items-center justify-center">
                                <div className="text-center">
                                    <div className="w-12 h-12 border-4 border-[#6b2dff] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                    <p className="text-gray-400">Loading conversation...</p>
                                </div>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="h-full flex items-center justify-center">
                                <div className="text-center max-w-md">
                                    <PaperAirplaneIcon className="w-16 h-16 text-[#6b2dff] mx-auto mb-4 animate-bounce" />
                                    <h2 className="text-2xl font-semibold mb-2 text-white">Start a Conversation</h2>
                                    <p className="text-gray-400">
                                        Send a message to begin chatting with ANVI. I'm here to help with anything you need!
                                    </p>
                                    {!isOnline && (
                                        <p className="mt-4 text-yellow-400 text-sm">
                                            ⚡ You're offline. I'll use offline capabilities for basic responses.
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <>
                                {messages.map((message, index) => (
                                    <MessageBubble
                                        key={message.id}
                                        message={message}
                                        isLast={index === messages.length - 1}
                                    />
                                ))}
                                <div ref={messagesEndRef} />
                            </>
                        )}
                    </div>
                </Card>
            </div>

            {/* Fixed Input Area */}
            <div className="flex-shrink-0 p-4">
                <Card variant="glass" className="p-4 border border-[#2d2d2d]">
                    <div className="flex gap-3">
                        <Input
                            ref={inputRef}
                            type="text"
                            placeholder={isOnline ? "Type your message..." : "Type your message (offline mode)"}
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            disabled={isSending}
                            className="flex-1"
                        />
                        <Button
                            onClick={handleSendMessage}
                            variant="primary"
                            disabled={!inputMessage.trim() || isSending}
                            leftIcon={<PaperAirplaneIcon className="w-5 h-5" />}
                        >
                            Send
                        </Button>
                    </div>
                    {!isOnline && (
                        <p className="mt-2 text-xs text-yellow-400 text-center">
                            ⚡ Offline mode: Basic commands and previous conversations available
                        </p>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default ChatPage;