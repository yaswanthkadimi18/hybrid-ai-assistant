import React, { useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon, ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAppDispatch } from '../../store/store';
import { hideToast } from '../../store/slices/uiSlice';
import { cn } from '../../utils/helpers';

interface ToastProps {
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    duration?: number;
}

const Toast: React.FC<ToastProps> = ({ type, message, duration = 3000 }) => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(hideToast());
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, dispatch]);

    const icons = {
        success: <CheckCircleIcon className="w-5 h-5 text-green-400" />,
        error: <XCircleIcon className="w-5 h-5 text-red-400" />,
        info: <InformationCircleIcon className="w-5 h-5 text-[#6b2dff]" />,
        warning: <ExclamationTriangleIcon className="w-5 h-5 text-yellow-400" />,
    };

    const backgrounds = {
        success: 'bg-green-500/10 border-green-500/30',
        error: 'bg-red-500/10 border-red-500/30',
        info: 'bg-[#6b2dff]/10 border-[#6b2dff]/30',
        warning: 'bg-yellow-500/10 border-yellow-500/30',
    };

    return (
        <div className="fixed top-4 right-4 z-50 animate-slideIn">
            <div className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-lg bg-[#121212]',
                backgrounds[type]
            )}>
                {icons[type]}
                <p className="text-sm text-gray-300">{message}</p>
                <button
                    onClick={() => dispatch(hideToast())}
                    className="p-1 hover:bg-[#1e1e1e] rounded-lg transition-colors text-gray-500 hover:text-gray-400"
                >
                    <XMarkIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default Toast;