import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    ArrowLeftIcon,
    SunIcon,
    MoonIcon,
    SpeakerWaveIcon,
    MicrophoneIcon,
    BellIcon,
    ShieldCheckIcon,
    ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../store/store';
import { toggleTheme, showToast } from '../store/slices/uiSlice';
import { updateUser } from '../store/slices/authSlice';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const settingsSchema = z.object({
    wakeWord: z.string().min(2, 'Wake word must be at least 2 characters'),
    voiceSpeed: z.number().min(0.5).max(2),
    voicePitch: z.number().min(0.5).max(2),
    name: z.string().min(2, 'Name must be at least 2 characters'),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

const SettingsPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);
    const theme = useAppSelector((state) => state.ui.theme);

    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'general' | 'voice' | 'privacy' | 'notifications'>('general');

    const { register, handleSubmit, watch, formState: { errors } } = useForm<SettingsFormData>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            wakeWord: user?.preferences?.wakeWord || 'hey anvi',
            voiceSpeed: user?.preferences?.voiceSpeed || 1,
            voicePitch: user?.preferences?.voicePitch || 1,
            name: user?.name || '',
        },
    });

    // Watch the values for display
    const voiceSpeed = watch('voiceSpeed');
    const voicePitch = watch('voicePitch');

    const tabs = [
        { id: 'general', name: 'General', icon: SunIcon },
        { id: 'voice', name: 'Voice Settings', icon: SpeakerWaveIcon },
        { id: 'privacy', name: 'Privacy', icon: ShieldCheckIcon },
        { id: 'notifications', name: 'Notifications', icon: BellIcon },
    ];

    const onSubmit = async (data: SettingsFormData) => {
        setIsSaving(true);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            dispatch(updateUser({
                name: data.name,
                preferences: {
                    theme: user?.preferences?.theme || 'dark',
                    wakeWord: data.wakeWord,
                    voiceSpeed: data.voiceSpeed,
                    voicePitch: data.voicePitch,
                    offlineCapabilities: user?.preferences?.offlineCapabilities || [],
                },
            }));

            dispatch(showToast({
                type: 'success',
                message: 'Settings saved successfully',
            }));
        } catch (error) {
            dispatch(showToast({
                type: 'error',
                message: 'Failed to save settings',
            }));
        } finally {
            setIsSaving(false);
        }
    };

    const handleResetVoice = () => {
        dispatch(showToast({
            type: 'info',
            message: 'Voice enrollment reset. Please re-enroll your voice.',
        }));
    };

    return (
        <div className="max-w-4xl mx-auto p-4">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<ArrowLeftIcon className="w-5 h-5" />}
                    onClick={() => navigate('/mode-selection')}
                >
                    Back
                </Button>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Sidebar */}
                <Card variant="dark" className="p-4">
                    <nav className="space-y-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === tab.id
                                        ? 'bg-[#6b2dff] text-white'
                                        : 'text-gray-400 hover:bg-[#6b2dff]/10 hover:text-[#6b2dff]'
                                    }`}
                            >
                                <tab.icon className="w-5 h-5" />
                                <span className="text-sm">{tab.name}</span>
                            </button>
                        ))}
                    </nav>
                </Card>

                {/* Content */}
                <Card variant="glass" className="p-6 md:col-span-3">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {activeTab === 'general' && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-semibold text-white border-l-4 border-[#6b2dff] pl-4">
                                    General Settings
                                </h2>

                                <Input
                                    label="Display Name"
                                    placeholder="Enter your name"
                                    error={errors.name?.message}
                                    {...register('name')}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Theme
                                    </label>
                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => theme !== 'dark' && dispatch(toggleTheme())}
                                            className={`flex-1 p-4 rounded-lg border-2 transition-all ${theme === 'dark'
                                                    ? 'border-[#6b2dff] bg-[#6b2dff]/10 shadow-[0_0_15px_rgba(107,45,255,0.3)]'
                                                    : 'border-[#2d2d2d] hover:border-[#6b2dff]/50'
                                                }`}
                                        >
                                            <MoonIcon className="w-6 h-6 mx-auto mb-2 text-[#6b2dff]" />
                                            <span className="text-sm text-gray-300">Dark</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => theme !== 'light' && dispatch(toggleTheme())}
                                            className={`flex-1 p-4 rounded-lg border-2 transition-all ${theme === 'light'
                                                    ? 'border-[#6b2dff] bg-[#6b2dff]/10 shadow-[0_0_15px_rgba(107,45,255,0.3)]'
                                                    : 'border-[#2d2d2d] hover:border-[#6b2dff]/50'
                                                }`}
                                        >
                                            <SunIcon className="w-6 h-6 mx-auto mb-2 text-[#6b2dff]" />
                                            <span className="text-sm text-gray-300">Light</span>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Language
                                    </label>
                                    <select className="w-full px-4 py-3 bg-[#1e1e1e] border border-[#2d2d2d] rounded-lg focus:outline-none focus:border-[#6b2dff] focus:shadow-[0_0_15px_rgba(107,45,255,0.3)] transition-all duration-200 text-gray-200">
                                        <option value="en" className="bg-[#1e1e1e]">English (US)</option>
                                        <option value="en-uk" className="bg-[#1e1e1e]">English (UK)</option>
                                        <option value="es" className="bg-[#1e1e1e]">Spanish</option>
                                        <option value="fr" className="bg-[#1e1e1e]">French</option>
                                        <option value="de" className="bg-[#1e1e1e]">German</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {activeTab === 'voice' && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-semibold text-white border-l-4 border-[#6b2dff] pl-4">
                                    Voice Settings
                                </h2>

                                <Input
                                    label="Wake Word"
                                    placeholder="e.g., hey anvi, hello anvi"
                                    leftIcon={<MicrophoneIcon className="w-5 h-5 text-[#6b2dff]" />}
                                    error={errors.wakeWord?.message}
                                    {...register('wakeWord')}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Voice Speed: <span className="text-[#6b2dff]">{voiceSpeed?.toFixed(1)}</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="0.5"
                                        max="2"
                                        step="0.1"
                                        className="w-full accent-[#6b2dff]"
                                        {...register('voiceSpeed', { valueAsNumber: true })}
                                    />
                                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                                        <span>Slow (0.5)</span>
                                        <span>Normal (1.0)</span>
                                        <span>Fast (2.0)</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Voice Pitch: <span className="text-[#6b2dff]">{voicePitch?.toFixed(1)}</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="0.5"
                                        max="2"
                                        step="0.1"
                                        className="w-full accent-[#6b2dff]"
                                        {...register('voicePitch', { valueAsNumber: true })}
                                    />
                                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                                        <span>Low (0.5)</span>
                                        <span>Normal (1.0)</span>
                                        <span>High (2.0)</span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-[#2d2d2d]">
                                    <h3 className="text-lg font-medium mb-4 text-white">Voice Enrollment</h3>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-400">
                                                Status: {user?.isVoiceEnrolled ? (
                                                    <span className="text-[#6b2dff]">Enrolled</span>
                                                ) : (
                                                    <span className="text-yellow-400">Not Enrolled</span>
                                                )}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant={user?.isVoiceEnrolled ? 'danger' : 'primary'}
                                            size="sm"
                                            leftIcon={<ArrowPathIcon className="w-4 h-4" />}
                                            onClick={handleResetVoice}
                                        >
                                            {user?.isVoiceEnrolled ? 'Reset Voice' : 'Enroll Voice'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'privacy' && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-semibold text-white border-l-4 border-[#6b2dff] pl-4">
                                    Privacy Settings
                                </h2>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                                        <div>
                                            <h3 className="font-medium text-white">Voice Data Storage</h3>
                                            <p className="text-sm text-gray-400">Store voice samples locally</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-[#2d2d2d] rounded-full peer peer-checked:bg-[#6b2dff] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                                        <div>
                                            <h3 className="font-medium text-white">Conversation History</h3>
                                            <p className="text-sm text-gray-400">Save chat history locally</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-[#2d2d2d] rounded-full peer peer-checked:bg-[#6b2dff] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                                        <div>
                                            <h3 className="font-medium text-white">Analytics</h3>
                                            <p className="text-sm text-gray-400">Help improve ANVI by sharing usage data</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" />
                                            <div className="w-11 h-6 bg-[#2d2d2d] rounded-full peer peer-checked:bg-[#6b2dff] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-semibold text-white border-l-4 border-[#6b2dff] pl-4">
                                    Notification Settings
                                </h2>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                                        <div>
                                            <h3 className="font-medium text-white">Push Notifications</h3>
                                            <p className="text-sm text-gray-400">Receive notifications on your device</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-[#2d2d2d] rounded-full peer peer-checked:bg-[#6b2dff] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                                        <div>
                                            <h3 className="font-medium text-white">Email Updates</h3>
                                            <p className="text-sm text-gray-400">Receive updates and news via email</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" />
                                            <div className="w-11 h-6 bg-[#2d2d2d] rounded-full peer peer-checked:bg-[#6b2dff] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-[#1e1e1e] rounded-lg border border-[#2d2d2d]">
                                        <div>
                                            <h3 className="font-medium text-white">Sound Effects</h3>
                                            <p className="text-sm text-gray-400">Play sounds for notifications</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-[#2d2d2d] rounded-full peer peer-checked:bg-[#6b2dff] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end pt-4">
                            <Button
                                type="submit"
                                variant="primary"
                                isLoading={isSaving}
                            >
                                Save Changes
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default SettingsPage;