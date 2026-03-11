import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { MicrophoneIcon, KeyIcon } from '@heroicons/react/24/outline';
import { useLoginMutation, useVoiceLoginMutation } from '../../services/authApi';
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition';
import { useVoiceBiometrics } from '../../hooks/useVoiceBiometrics';
import { setCredentials } from '../../store/slices/authSlice';
import { useAppDispatch } from '@/store/store';
import { Link, useNavigate } from 'react-router-dom';

interface LoginForm {
    phone: string;
    password: string;
}

const Login: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [loginMethod, setLoginMethod] = useState<'password' | 'voice'>('password');
    const [phone, setPhone] = useState('');

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();
    const [login, { isLoading: passwordLoading }] = useLoginMutation();
    const [voiceLogin, { isLoading: voiceLoading }] = useVoiceLoginMutation();

    const { extractVoiceFeatures } = useVoiceBiometrics();
    const { startListening, stopListening, isListening, transcript } = useVoiceRecognition({
        continuous: false,
        onCommand: async (command) => {
            // Handle voice command for login
            if (phone) {
                await handleVoiceLogin(command);
            }
        },
    });

    const handlePasswordLogin = async (data: LoginForm) => {
        try {
            const response = await login(data).unwrap();
            dispatch(setCredentials(response));
            toast.success('Login successful!');
            navigate('/mode-selection');
        } catch (error) {
            toast.error('Login failed. Please check your credentials.');
        }
    };

    const handleVoiceLogin = async (voiceCommand?: string) => {
        if (!phone) {
            toast.error('Please enter your phone number first');
            return;
        }

        try {
            // Simulate voice feature extraction
            const voiceFeatures = await extractVoiceFeatures(new ArrayBuffer(0));
            const response = await voiceLogin({ phone, voiceFeatures }).unwrap();
            dispatch(setCredentials(response));
            toast.success('Voice login successful!');
            navigate('/mode-selection');
        } catch (error) {
            toast.error('Voice authentication failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass-card rounded-2xl p-8 w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-anvi-accent to-blue-500 bg-clip-text text-transparent">
                        ANVI
                    </h1>
                    <p className="text-gray-400 mt-2">Your Neural Voice Interface</p>
                </div>

                {/* Login Method Toggle */}
                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => setLoginMethod('password')}
                        className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all ${loginMethod === 'password'
                                ? 'bg-anvi-accent text-anvi-dark'
                                : 'bg-white/5 text-gray-400 hover:bg-white/10'
                            }`}
                    >
                        <KeyIcon className="w-5 h-5" />
                        Password
                    </button>
                    <button
                        onClick={() => setLoginMethod('voice')}
                        className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all ${loginMethod === 'voice'
                                ? 'bg-anvi-accent text-anvi-dark'
                                : 'bg-white/5 text-gray-400 hover:bg-white/10'
                            }`}
                    >
                        <MicrophoneIcon className="w-5 h-5" />
                        Voice
                    </button>
                </div>

                {loginMethod === 'password' ? (
                    <form onSubmit={handleSubmit(handlePasswordLogin)} className="space-y-4">
                        <div>
                            <input
                                type="tel"
                                placeholder="Phone Number"
                                {...register('phone', { required: 'Phone number is required' })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                            />
                            {errors.phone && (
                                <p className="text-red-400 text-sm mt-1">{errors.phone.message}</p>
                            )}
                        </div>

                        <div>
                            <input
                                type="password"
                                placeholder="Password"
                                {...register('password', { required: 'Password is required' })}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                            />
                            {errors.password && (
                                <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={passwordLoading}
                            className="w-full py-3 bg-anvi-accent text-anvi-dark rounded-lg font-semibold hover:bg-opacity-80 transition-all disabled:opacity-50"
                        >
                            {passwordLoading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <input
                                type="tel"
                                placeholder="Phone Number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                            />
                        </div>

                        <div className="text-center">
                            <button
                                onClick={isListening ? stopListening : startListening}
                                disabled={voiceLoading || !phone}
                                className={`relative w-24 h-24 rounded-full mx-auto flex items-center justify-center transition-all ${isListening
                                        ? 'bg-red-500 animate-pulse'
                                        : 'bg-anvi-accent hover:bg-opacity-80'
                                    } ${(!phone || voiceLoading) && 'opacity-50 cursor-not-allowed'}`}
                            >
                                <MicrophoneIcon className="w-10 h-10 text-white" />
                                {isListening && (
                                    <span className="absolute -bottom-8 text-sm text-gray-400">
                                        Listening...
                                    </span>
                                )}
                            </button>
                            <p className="mt-10 text-sm text-gray-400">
                                {isListening
                                    ? 'Say "Hey ANVI" to login'
                                    : 'Click the microphone and speak to login with your voice'}
                            </p>
                        </div>

                        {transcript && (
                            <div className="p-3 bg-white/5 rounded-lg">
                                <p className="text-sm text-gray-300">Heard: "{transcript}"</p>
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-6 text-center">
                    <Link
                        to="/register"
                        className="text-anvi-accent hover:underline text-sm"
                    >
                        New user? Register here
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Login;