import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChatBubbleLeftIcon, MicrophoneIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { useAppSelector } from '../store/store';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const ModeSelectionPage: React.FC = () => {
    const navigate = useNavigate();
    const user = useAppSelector((state) => state.auth.user);

    const modes = [
        {
            id: 'chat',
            title: 'Text Chat',
            description: 'Have a written conversation with ANVI. Perfect for quiet environments or detailed discussions.',
            icon: ChatBubbleLeftIcon,
            path: '/chat',
            features: ['Real-time responses', 'Message history', 'Code highlighting'],
        },
        {
            id: 'voice',
            title: 'Voice Assistant',
            description: 'Experience the full JARVIS-like interaction. Just say "Hey ANVI" and start talking naturally.',
            icon: MicrophoneIcon,
            path: '/voice-assistant',
            features: ['Wake word detection', 'Voice biometrics', 'Offline capabilities', 'Text-to-speech'],
            highlight: true,
        },
    ];

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-6xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="page-header mb-4">Welcome back, {user?.name}!</h1>
                    <p className="text-gray-400 text-lg">
                        How would you like to interact with ANVI today?
                    </p>
                </div>

                {/* Mode Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {modes.map((mode) => (
                        <Card
                            key={mode.id}
                            variant={mode.highlight ? 'purple' : 'glass'}
                            onClick={() => navigate(mode.path)}
                            className="group cursor-pointer hover:scale-105"
                        >
                            <div className="p-8">
                                {/* Icon */}
                                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 ${mode.highlight
                                        ? 'bg-[#6b2dff]/20 group-hover:bg-[#6b2dff]/30'
                                        : 'bg-[#1e1e1e] group-hover:bg-[#2d2d2d]'
                                    } transition-all duration-300`}>
                                    <mode.icon className={`w-10 h-10 ${mode.highlight ? 'text-[#6b2dff]' : 'text-gray-400'
                                        }`} />
                                </div>

                                {/* Title */}
                                <h2 className="text-2xl font-semibold mb-3 text-white">{mode.title}</h2>

                                {/* Description */}
                                <p className="text-gray-400 mb-6">{mode.description}</p>

                                {/* Features */}
                                <ul className="space-y-2 mb-6">
                                    {mode.features.map((feature, index) => (
                                        <li key={index} className="flex items-center gap-2 text-sm text-gray-400">
                                            <span className={`w-1.5 h-1.5 rounded-full ${mode.highlight ? 'bg-[#6b2dff]' : 'bg-gray-600'
                                                }`} />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                {/* Action Button */}
                                <Button
                                    variant={mode.highlight ? 'primary' : 'outline'}
                                    className="w-full"
                                >
                                    Select {mode.title}
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Voice Enrollment Status */}
                {!user?.isVoiceEnrolled && (
                    <Card variant="dark" className="mt-8 p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                                <p className="text-yellow-400">
                                    ⚡ For the best voice experience, consider enrolling your voice in settings
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<Cog6ToothIcon className="w-4 h-4" />}
                                onClick={() => navigate('/settings')}
                            >
                                Go to Settings
                            </Button>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default ModeSelectionPage;