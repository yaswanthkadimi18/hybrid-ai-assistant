import { cn } from '../../utils/helpers';
import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'default' | 'glass' | 'purple' | 'dark';
    onClick?: () => void;
    hoverEffect?: boolean;
}

const Card: React.FC<CardProps> = ({
    children,
    className,
    variant = 'glass',
    onClick,
    hoverEffect = true,
}) => {
    const variants = {
        default: 'bg-[#1e1e1e] border border-[#2d2d2d]',

        glass: 'bg-[#121212]/80 backdrop-blur-lg border border-[#2d2d2d] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]',

        purple: 'bg-[#1e1e1e] border border-[#6b2dff]/30 shadow-[0_0_20px_rgba(107,45,255,0.2)]',

        dark: 'bg-[#0a0a0a] border border-[#2d2d2d]',
    };

    const hoverStyles = {
        default: 'hover:border-[#6b2dff]/50 hover:shadow-[0_0_25px_rgba(107,45,255,0.2)] hover:-translate-y-1',
        glass: 'hover:border-[#6b2dff]/50 hover:shadow-[0_0_30px_rgba(107,45,255,0.3)] hover:-translate-y-1',
        purple: 'hover:border-[#6b2dff] hover:shadow-[0_0_30px_rgba(107,45,255,0.4)] hover:-translate-y-1',
        dark: 'hover:border-[#6b2dff]/50 hover:shadow-[0_0_25px_rgba(107,45,255,0.2)] hover:-translate-y-1',
    };

    return (
        <div
            className={cn(
                'rounded-2xl transition-all duration-300',
                variants[variant],
                onClick && hoverEffect && hoverStyles[variant],
                onClick && 'cursor-pointer',
                className
            )}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

export default Card;