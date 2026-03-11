import React from 'react';
import { cn, formatTime } from '../../utils/helpers';
import { Message } from '../../types';

interface MessageBubbleProps {
    message: Message;
    isLast?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isLast }) => {
    const isUser = message.role === 'user';

    return (
        <div
            className={cn(
                'flex gap-3',
                isUser ? 'flex-row-reverse' : 'flex-row',
                !isLast && 'mb-4'
            )}
        >
            {/* Avatar */}
            <div className={cn(
                'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                isUser ? 'bg-[#6b2dff]' : 'bg-[#1e1e1e] border border-[#2d2d2d]'
            )}>
                {isUser ? (
                    <span className="text-white text-sm font-bold">U</span>
                ) : (
                    <span className="text-[#6b2dff] text-sm font-bold">A</span>
                )}
            </div>

            {/* Message Content */}
            <div className={cn(
                'flex flex-col max-w-[70%]',
                isUser ? 'items-end' : 'items-start'
            )}>
                <div className={cn(
                    'px-4 py-2 rounded-2xl',
                    isUser
                        ? 'bg-[#6b2dff] text-white rounded-tr-none'
                        : 'bg-[#1e1e1e] border border-[#2d2d2d] text-gray-200 rounded-tl-none'
                )}>
                    <p className="text-sm whitespace-pre-wrap break-words">
                        {message.content}
                    </p>
                </div>

                {/* Only show timestamp, no offline badge */}
                <div className="flex items-center gap-2 mt-1 px-2">
                    <span className="text-xs text-gray-500">
                        {formatTime(message.timestamp)}
                    </span>
                    {/* Removed the offline badge completely */}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;