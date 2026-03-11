import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    HomeIcon,
    ChatBubbleLeftIcon,
    MicrophoneIcon,
    Cog6ToothIcon,
    UserCircleIcon,
    ArrowLeftOnRectangleIcon,
    ChevronDoubleLeftIcon,
    ChevronDoubleRightIcon,
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { cn } from '../../utils/helpers';

const Sidebar: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const isOpen = useAppSelector((state) => state.ui.sidebarOpen);
    const user = useAppSelector((state) => state.auth.user);

    const navigation = [
        { name: 'Mode Selection', path: '/mode-selection', icon: HomeIcon },
        { name: 'Text Chat', path: '/chat', icon: ChatBubbleLeftIcon },
        { name: 'Voice Assistant', path: '/voice-assistant', icon: MicrophoneIcon },
        { name: 'Profile', path: '/profile', icon: UserCircleIcon },
        { name: 'Settings', path: '/settings', icon: Cog6ToothIcon },
    ];

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    return (
        <div
            className={cn(
                'fixed left-0 top-0 h-full bg-[#121212] border-r border-[#2d2d2d] transition-all duration-300 z-50',
                isOpen ? 'w-64' : 'w-20'
            )}
            style={{ boxShadow: '5px 0 30px rgba(107, 45, 255, 0.15)' }}
        >
            {/* Toggle Button */}
            <button
                onClick={() => dispatch(toggleSidebar())}
                className="absolute -right-3 top-20 p-1.5 bg-[#6b2dff] rounded-full text-white hover:bg-[#8b5cf6] transition-colors shadow-[0_0_15px_rgba(107,45,255,0.5)]"
            >
                {isOpen ? (
                    <ChevronDoubleLeftIcon className="w-4 h-4" />
                ) : (
                    <ChevronDoubleRightIcon className="w-4 h-4" />
                )}
            </button>

            {/* Logo */}
            <div className="p-6 border-b border-[#2d2d2d]">
                <div className={cn(
                    'flex items-center',
                    isOpen ? 'justify-start' : 'justify-center'
                )}>
                    <div className="w-8 h-8 bg-[#6b2dff] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(107,45,255,0.5)]">
                        <span className="text-white font-bold text-xl">A</span>
                    </div>
                    {isOpen && (
                        <span className="ml-3 text-xl font-bold bg-gradient-to-r from-[#6b2dff] to-[#8b5cf6] bg-clip-text text-transparent">
                            ANVI
                        </span>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="p-4 space-y-2">
                {navigation.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => {
                            // Define base classes
                            const baseClasses = 'flex items-center p-3 rounded-lg transition-all duration-200';
                            const justifyClass = isOpen ? 'justify-start' : 'justify-center';

                            // Active state classes
                            const activeClasses = isActive
                                ? 'bg-[#6b2dff] text-white shadow-[0_0_15px_rgba(107,45,255,0.3)]'
                                : 'text-gray-400 hover:bg-[#1e1e1e] hover:text-[#6b2dff]';

                            return cn(baseClasses, justifyClass, activeClasses);
                        }}
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon className={cn(
                                    "w-5 h-5",
                                    isActive ? 'text-white' : 'text-gray-400 group-hover:text-[#6b2dff]'
                                )} />
                                {isOpen && <span className="ml-3 text-sm">{item.name}</span>}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User Info & Logout */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#2d2d2d] bg-[#121212]">
                {isOpen ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#1e1e1e] rounded-full flex items-center justify-center border border-[#2d2d2d]">
                                <UserCircleIcon className="w-5 h-5 text-[#6b2dff]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                    {user?.name}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                    {user?.phone}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
                        >
                            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
                            <span className="text-sm">Logout</span>
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleLogout}
                        className="flex justify-center w-full p-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Logout"
                    >
                        <ArrowLeftOnRectangleIcon className="w-5 h-5" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default Sidebar;