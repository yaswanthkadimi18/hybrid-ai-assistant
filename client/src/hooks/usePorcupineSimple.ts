import { useEffect, useRef, useState } from 'react';

// We'll use a simple approach - load Porcupine from CDN
declare global {
    interface Window {
        PorcupineWeb: any;
    }
}

interface UsePorcupineSimpleProps {
    accessKey: string;
    wakeWord?: string;
    onWakeWordDetected?: () => void;
}

export const usePorcupineSimple = ({
    accessKey,
    wakeWord = 'hey anvi',
    onWakeWordDetected,
}: UsePorcupineSimpleProps) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isListening, setIsListening] = useState(false);
    const porcupineRef = useRef<any>(null);

    useEffect(() => {
        // Load Porcupine script from CDN
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@picovoice/porcupine-web@3.0.0/dist/porcupine-web.iife.js';
        script.async = true;
        script.onload = () => {
            console.log('✅ Porcupine script loaded');
            initializePorcupine();
        };
        script.onerror = () => {
            setError('Failed to load Porcupine script');
        };
        document.head.appendChild(script);

        return () => {
            document.head.removeChild(script);
            if (porcupineRef.current) {
                porcupineRef.current.release();
            }
        };
    }, []);

    const initializePorcupine = async () => {
        try {
            if (!window.PorcupineWeb) {
                throw new Error('PorcupineWeb not available');
            }

            // Create Porcupine instance
            const porcupine = await window.PorcupineWeb.create(
                accessKey,
                [wakeWord],
                (keywordIndex: number) => {
                    console.log(`🔊 Wake word detected (index: ${keywordIndex})`);
                    if (onWakeWordDetected) {
                        onWakeWordDetected();
                    }
                }
            );

            porcupineRef.current = porcupine;
            setIsLoaded(true);
            setError(null);
            console.log('✅ Porcupine initialized');
        } catch (err: any) {
            console.error('❌ Porcupine init error:', err);
            setError(err.message || 'Failed to initialize');
        }
    };

    const start = async () => {
        if (porcupineRef.current && !isListening) {
            try {
                await porcupineRef.current.start();
                setIsListening(true);
                console.log('🎤 Porcupine started listening');
            } catch (err: any) {
                console.error('Failed to start:', err);
                setError(err.message);
            }
        }
    };

    const stop = async () => {
        if (porcupineRef.current && isListening) {
            try {
                await porcupineRef.current.stop();
                setIsListening(false);
                console.log('🛑 Porcupine stopped');
            } catch (err: any) {
                console.error('Failed to stop:', err);
            }
        }
    };

    return {
        isLoaded,
        isListening,
        error,
        start,
        stop,
    };
};