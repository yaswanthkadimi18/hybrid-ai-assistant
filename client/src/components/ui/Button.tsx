import { cn } from '../../utils/helpers';
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    className,
    disabled,
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-[#6b2dff] text-white hover:bg-[#8b5cf6] shadow-[0_0_20px_rgba(107,45,255,0.3)] hover:shadow-[0_0_30px_rgba(107,45,255,0.5)]',
        secondary: 'bg-[#1e1e1e] text-gray-300 hover:bg-[#2d2d2d] border border-[#2d2d2d]',
        outline: 'bg-transparent text-[#6b2dff] hover:bg-[#6b2dff]/10 border border-[#6b2dff]/30',
        danger: 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30',
        ghost: 'hover:bg-[#1e1e1e] text-gray-400 hover:text-gray-300',
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2',
        lg: 'px-6 py-3 text-lg',
    };

    return (
        <button
            className={cn(
                baseStyles,
                variants[variant],
                sizes[size],
                isLoading && 'cursor-wait opacity-70',
                className
            )}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" stroke="#6b2dff" cx="12" cy="12" r="10" strokeWidth="4" />
                    <path className="opacity-75" fill="#6b2dff" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
            )}
            {leftIcon && !isLoading && <span className="mr-2">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="ml-2">{rightIcon}</span>}
        </button>
    );
};

export default Button;