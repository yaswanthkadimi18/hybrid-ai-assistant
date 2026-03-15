import React, { useEffect, useRef } from 'react';

interface FrequencyWaveProps {
    isActive: boolean;
    isListening: boolean;
    isSpeaking: boolean;
    audioLevel?: number;
    confidence?: number | null;
    mode?: 'idle' | 'listening' | 'speaking' | 'processing' | 'wake-word'; // Added 'wake-word'
}

const FrequencyWave: React.FC<FrequencyWaveProps> = ({
    isActive,
    isListening,
    isSpeaking,
    audioLevel = 0,
    confidence,
    mode = 'idle'
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width = 800;
        const height = canvas.height = 400;

        const draw = () => {
            ctx.clearRect(0, 0, width, height);

            const centerX = width / 2;
            const centerY = height / 2;

            // Draw background grid (subtle)
            ctx.strokeStyle = 'rgba(107, 45, 255, 0.1)';
            ctx.lineWidth = 1;

            // Horizontal lines
            for (let i = 0; i < 5; i++) {
                const y = centerY - 100 + i * 50;
                ctx.beginPath();
                ctx.moveTo(100, y);
                ctx.lineTo(width - 100, y);
                ctx.strokeStyle = 'rgba(107, 45, 255, 0.05)';
                ctx.stroke();
            }

            // ===== FREQUENCY BARS =====
            const barCount = 40;
            const barWidth = (width - 200) / barCount;
            const baseHeight = 30;

            for (let i = 0; i < barCount; i++) {
                const x = 100 + i * barWidth;

                // Calculate height based on mode and audio level
                let barHeight = 0;
                let opacity = 0.3;

                if (!isActive) {
                    // Idle state - very subtle pulsing
                    barHeight = 20 + Math.sin(Date.now() * 0.002 + i) * 5;
                    opacity = 0.2;
                } else if (mode === 'wake-word') {
                    // Wake word waiting state - gentle pulsing purple
                    barHeight = 35 + Math.sin(Date.now() * 0.003 + i * 0.3) * 15;
                    opacity = 0.5 + Math.sin(Date.now() * 0.002 + i) * 0.2;
                } else if (isListening) {
                    // Listening - responsive to audio level
                    barHeight = 30 + (audioLevel * 150) * (0.5 + 0.5 * Math.sin(Date.now() * 0.01 + i));
                    opacity = 0.6 + audioLevel * 0.4;
                } else if (isSpeaking) {
                    // Speaking - strong waves
                    barHeight = 60 + Math.sin(Date.now() * 0.02 + i) * 40;
                    opacity = 0.8 + Math.sin(Date.now() * 0.02 + i) * 0.2;
                } else if (mode === 'processing') {
                    // Processing - moving waves
                    barHeight = 40 + Math.sin(Date.now() * 0.015 + i * 0.5) * 30;
                    opacity = 0.7;
                }

                // Create gradient for bar
                const gradient = ctx.createLinearGradient(x, centerY - barHeight / 2, x, centerY + barHeight / 2);

                if (mode === 'wake-word') {
                    // Purple/yellow gradient for wake word mode
                    gradient.addColorStop(0, '#8b5cf6');
                    gradient.addColorStop(0.5, '#fbbf24');
                    gradient.addColorStop(1, '#6b2dff');
                } else if (isSpeaking) {
                    gradient.addColorStop(0, '#6b2dff');
                    gradient.addColorStop(0.5, '#fbbf24');
                    gradient.addColorStop(1, '#6b2dff');
                } else if (isListening) {
                    gradient.addColorStop(0, '#8b5cf6');
                    gradient.addColorStop(1, '#6b2dff');
                } else {
                    gradient.addColorStop(0, '#4c1d95');
                    gradient.addColorStop(1, '#2e1065');
                }

                // Draw bar
                ctx.fillStyle = gradient;
                ctx.globalAlpha = opacity;
                ctx.fillRect(x, centerY - barHeight / 2, barWidth - 2, barHeight);
            }

            // ===== CENTER LINE =====
            ctx.beginPath();
            ctx.moveTo(100, centerY);
            ctx.lineTo(width - 100, centerY);
            ctx.strokeStyle = 'rgba(107, 45, 255, 0.2)';
            ctx.lineWidth = 1;
            ctx.stroke();

            // ===== GLOWING CIRCLE =====
            ctx.shadowBlur = 50;
            ctx.shadowColor = mode === 'wake-word' ? '#fbbf24' : '#6b2dff';
            ctx.globalAlpha = 0.1;

            ctx.beginPath();
            ctx.arc(centerX, centerY, 100 + Math.sin(Date.now() * 0.003) * 10, 0, Math.PI * 2);
            ctx.strokeStyle = mode === 'wake-word' ? '#fbbf24' : '#6b2dff';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.shadowBlur = 30;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 70, 0, Math.PI * 2);
            ctx.strokeStyle = mode === 'wake-word' ? '#6b2dff' : '#fbbf24';
            ctx.stroke();

            // ===== STATUS TEXT =====
            ctx.shadowBlur = 0;
            ctx.font = 'bold 14px Inter, system-ui, sans-serif';
            ctx.fillStyle = '#9ca3af';
            ctx.textAlign = 'center';

            let statusText = '';
            if (mode === 'wake-word') {
                statusText = '🎤 Say "Hey Anvi" to wake me up';
            } else if (!isActive) {
                statusText = 'Assistant is sleeping';
            } else if (isListening) {
                statusText = 'Listening...';
            } else if (isSpeaking) {
                statusText = 'Speaking...';
            } else if (mode === 'processing') {
                statusText = 'Processing...';
            }

            ctx.fillText(statusText, centerX, height - 50);

            // ===== CONFIDENCE METER =====
            if (confidence) {
                ctx.font = '12px Inter, system-ui, sans-serif';
                ctx.fillStyle = '#6b2dff';
                ctx.fillText(`${Math.round(confidence * 100)}% Match`, centerX, 50);
            }

            animationRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isActive, isListening, isSpeaking, audioLevel, confidence, mode]);

    return (
        <div className="relative flex justify-center items-center">
            <canvas
                ref={canvasRef}
                className="w-full max-w-4xl h-auto"
                style={{
                    filter: 'drop-shadow(0 0 30px rgba(107, 45, 255, 0.3))'
                }}
            />

            {/* Status Icons */}
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex gap-4">
                {mode === 'wake-word' && (
                    <div className="flex gap-2">
                        <div className="w-2 h-2 bg-[#fbbf24] rounded-full animate-ping" />
                        <div className="w-2 h-2 bg-[#6b2dff] rounded-full animate-ping animation-delay-200" />
                        <div className="w-2 h-2 bg-[#fbbf24] rounded-full animate-ping animation-delay-400" />
                    </div>
                )}
                {isListening && (
                    <div className="flex gap-2">
                        <div className="w-2 h-2 bg-[#6b2dff] rounded-full animate-ping" />
                        <div className="w-2 h-2 bg-[#fbbf24] rounded-full animate-ping animation-delay-200" />
                        <div className="w-2 h-2 bg-[#6b2dff] rounded-full animate-ping animation-delay-400" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default FrequencyWave;