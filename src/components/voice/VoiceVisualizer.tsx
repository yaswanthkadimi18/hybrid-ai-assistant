import React, { useEffect, useRef } from 'react';
import { cn } from '../../utils/helpers';

interface VoiceVisualizerProps {
    isListening: boolean;
    volume?: number;
    className?: string;
    barCount?: number;
}

const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({
    isListening,
    volume = 0.5,
    className,
    barCount = 20,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>();

    useEffect(() => {
        if (!isListening) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const draw = () => {
            const width = canvas.width;
            const height = canvas.height;

            ctx.clearRect(0, 0, width, height);

            const barWidth = width / barCount - 2;
            const centerY = height / 2;

            for (let i = 0; i < barCount; i++) {
                // Generate random heights for visualization
                const randomHeight = Math.random() * height * volume * 0.8;
                const x = i * (barWidth + 2);

                // Create gradient
                const gradient = ctx.createLinearGradient(x, centerY - randomHeight / 2, x, centerY + randomHeight / 2);
                gradient.addColorStop(0, '#00d4ff');
                gradient.addColorStop(1, '#0066ff');

                // Draw top bar
                ctx.fillStyle = gradient;
                ctx.fillRect(x, centerY - randomHeight / 2, barWidth, randomHeight / 2);

                // Draw bottom bar (mirrored)
                ctx.fillStyle = gradient;
                ctx.fillRect(x, centerY, barWidth, randomHeight / 2);

                // Add glow effect
                ctx.shadowColor = '#00d4ff';
                ctx.shadowBlur = 10;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;
            }

            animationRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isListening, volume, barCount]);

    // Resize canvas on container resize
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const resizeCanvas = () => {
            const container = canvas.parentElement;
            if (container) {
                canvas.width = container.clientWidth;
                canvas.height = container.clientHeight;
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        return () => {
            window.removeEventListener('resize', resizeCanvas);
        };
    }, []);

    if (!isListening) {
        return (
            <div className={cn('flex items-center justify-center gap-1', className)}>
                {[...Array(5)].map((_, i) => (
                    <div
                        key={i}
                        className="w-1 bg-gray-600 rounded-full"
                        style={{
                            height: '20px',
                            opacity: 0.3,
                        }}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className={cn('relative w-full h-16', className)}>
            <canvas
                ref={canvasRef}
                className="w-full h-full"
                style={{ filter: 'drop-shadow(0 0 10px rgba(0, 212, 255, 0.5))' }}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-2 h-2 bg-anvi-accent rounded-full animate-ping opacity-50" />
            </div>
        </div>
    );
};

export default VoiceVisualizer;