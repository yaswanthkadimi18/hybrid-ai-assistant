import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeftIcon,
    UserCircleIcon,
    PhoneIcon,
    CalendarIcon,
    ClockIcon,
    ShieldCheckIcon,
    MicrophoneIcon,
    DocumentTextIcon,
    PencilIcon,
} from '@heroicons/react/24/outline';
import { useAppSelector } from '../store/store';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import VoiceVisualizer from '../components/voice/VoiceVisualizer';

const ProfilePage: React.FC = () => {
    const navigate = useNavigate();
    const user = useAppSelector((state) => state.auth.user);
    const [isEditing, setIsEditing] = useState(false);

    const stats = [
        { label: 'Total Conversations', value: '127', icon: DocumentTextIcon, change: '+12 this week' },
        { label: 'Voice Matches', value: '98%', icon: MicrophoneIcon, change: 'Excellent' },
        { label: 'Active Days', value: '45', icon: CalendarIcon, change: 'Last 30 days' },
        { label: 'Avg. Session', value: '12m', icon: ClockIcon, change: '+2m vs last week' },
    ];

    const recentActivities = [
        { action: 'Voice Login', time: '2 hours ago', status: 'success', confidence: 98 },
        { action: 'Asked about weather', time: '5 hours ago', status: 'success', confidence: 95 },
        { action: 'Set reminder', time: '1 day ago', status: 'success', confidence: 92 },
        { action: 'Voice enrollment', time: '3 days ago', status: 'success', confidence: 100 },
    ];

    return (
        <div className="h-full overflow-y-auto custom-scrollbar p-4">
            <div className="max-w-4xl mx-auto">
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
                    <h1 className="text-2xl font-bold text-white">Profile</h1>
                </div>

                {/* Profile Header Card */}
                <Card variant="glass" className="p-6 mb-6 border border-[#2d2d2d]">
                    <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <div className="w-20 h-20 bg-[#6b2dff]/20 rounded-full flex items-center justify-center border-2 border-[#6b2dff]/30">
                                    <UserCircleIcon className="w-12 h-12 text-[#6b2dff]" />
                                </div>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="absolute -bottom-1 -right-1 p-1.5 bg-[#6b2dff] rounded-full text-white hover:bg-[#8b5cf6] transition-colors shadow-[0_0_15px_rgba(107,45,255,0.5)]"
                                >
                                    <PencilIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <div>
                                <h2 className="text-2xl font-semibold text-white">{user?.name}</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <PhoneIcon className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-400">{user?.phone}</span>
                                </div>
                                <div className="flex items-center gap-2 mt-2 flex-wrap">
                                    <div className={`px-2 py-1 rounded-full text-xs ${user?.isVoiceEnrolled ? 'badge-success' : 'badge-warning'
                                        }`}>
                                        {user?.isVoiceEnrolled ? 'Voice Enrolled' : 'Voice Not Enrolled'}
                                    </div>
                                    <div className="badge-info">
                                        Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate('/settings')}
                        >
                            Edit Profile
                        </Button>
                    </div>
                </Card>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {stats.map((stat, index) => (
                        <Card key={index} variant="glass" className="p-4 border border-[#2d2d2d]">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">{stat.label}</p>
                                    <p className="text-2xl font-semibold mt-1 text-white">{stat.value}</p>
                                    <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                                </div>
                                <stat.icon className="w-8 h-8 text-[#6b2dff] opacity-50" />
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Voice Confidence Graph */}
                    <Card variant="glass" className="p-6 border border-[#2d2d2d]">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                            <ShieldCheckIcon className="w-5 h-5 text-[#6b2dff]" />
                            Voice Confidence History
                        </h3>
                        <div className="space-y-3">
                            {[98, 95, 97, 99, 96, 98, 97].map((confidence, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400 w-8">Day {index + 1}</span>
                                    <div className="flex-1 h-2 bg-[#1e1e1e] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-[#6b2dff] to-[#8b5cf6] rounded-full"
                                            style={{ width: `${confidence}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-[#6b2dff]">{confidence}%</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-[#2d2d2d]">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-400">Average Confidence</span>
                                <span className="text-[#6b2dff] font-semibold">97.3%</span>
                            </div>
                        </div>
                    </Card>

                    {/* Recent Activity */}
                    <Card variant="glass" className="p-6 border border-[#2d2d2d]">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                            <ClockIcon className="w-5 h-5 text-[#6b2dff]" />
                            Recent Activity
                        </h3>
                        <div className="space-y-4">
                            {recentActivities.map((activity, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-white">{activity.action}</p>
                                        <p className="text-xs text-gray-500">{activity.time}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${activity.status === 'success' ? 'bg-green-400' : 'bg-yellow-400'
                                            }`} />
                                        <span className="text-xs text-[#6b2dff]">{activity.confidence}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button variant="outline" size="sm" className="w-full mt-4">
                            View All Activity
                        </Button>
                    </Card>

                    {/* Voice Sample Preview */}
                    <Card variant="glass" className="p-6 md:col-span-2 border border-[#2d2d2d]">
                        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                            <MicrophoneIcon className="w-5 h-5 text-[#6b2dff]" />
                            Voice Sample Preview
                        </h3>
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            <div className="flex-1 w-full">
                                <VoiceVisualizer isListening={true} className="h-16 w-full" />
                            </div>
                            <div className="text-center md:text-right">
                                <p className="text-3xl font-bold text-[#6b2dff]">98%</p>
                                <p className="text-xs text-gray-400">Match Quality</p>
                            </div>
                        </div>
                        <div className="mt-6 flex flex-col sm:flex-row justify-end gap-2">
                            <Button variant="outline" size="sm">
                                Test Voice
                            </Button>
                            <Button variant="primary" size="sm">
                                Re-record Sample
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;