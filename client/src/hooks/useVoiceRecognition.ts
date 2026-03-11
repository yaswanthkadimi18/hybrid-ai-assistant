import { useState, useEffect, useCallback, useRef } from 'react';

interface UseVoiceRecognitionProps {
    wakeWord?: string;
    onWakeWordDetected?: () => void;
    onCommand?: (command: string) => void;
    continuous?: boolean;
}

interface UseVoiceRecognitionReturn {
    isListening: boolean;
    isWakeWordDetected: boolean;
    transcript: string;
    error: string | null;
    startListening: () => void;
    stopListening: () => void;
    resetWakeWord: () => void;
}

declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

export const useVoiceRecognition = ({
    wakeWord = 'hey anvi',
    onWakeWordDetected,
    onCommand,
    continuous = true,
}: UseVoiceRecognitionProps = {}): UseVoiceRecognitionReturn => {
    const [isListening, setIsListening] = useState(false);
    const [isWakeWordDetected, setIsWakeWordDetected] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [error, setError] = useState<string | null>(null);

    const recognitionRef = useRef<any>(null);
    const wakeWordRef = useRef(wakeWord.toLowerCase());

    useEffect(() => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            setError('Speech recognition is not supported in this browser');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();

        recognitionRef.current.continuous = continuous;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
            const last = event.results.length - 1;
            const text = event.results[last][0].transcript.toLowerCase();
            setTranscript(text);

            if (!isWakeWordDetected && text.includes(wakeWordRef.current)) {
                setIsWakeWordDetected(true);
                onWakeWordDetected?.();

                const command = text.replace(wakeWordRef.current, '').trim();
                if (command) {
                    onCommand?.(command);
                }
            } else if (isWakeWordDetected) {
                onCommand?.(text);
            }
        };

        recognitionRef.current.onerror = (event: any) => {
            setError(`Speech recognition error: ${event.error}`);
            setIsListening(false);
        };

        recognitionRef.current.onend = () => {
            if (isListening && continuous) {
                try {
                    recognitionRef.current?.start();
                } catch (err) {
                    console.error('Failed to restart recognition:', err);
                }
            } else {
                setIsListening(false);
                setIsWakeWordDetected(false);
            }
        };

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (err) {
                    // Ignore errors on cleanup
                }
            }
        };
    }, [continuous, onWakeWordDetected, onCommand, isWakeWordDetected, isListening]);

    const startListening = useCallback(() => {
        setError(null);
        setIsListening(true);
        setIsWakeWordDetected(false);
        try {
            recognitionRef.current?.start();
        } catch (err) {
            console.error('Failed to start recognition:', err);
            setError('Failed to start speech recognition');
        }
    }, []);

    const stopListening = useCallback(() => {
        setIsListening(false);
        setIsWakeWordDetected(false);
        try {
            recognitionRef.current?.stop();
        } catch (err) {
            console.error('Failed to stop recognition:', err);
        }
    }, []);

    const resetWakeWord = useCallback(() => {
        setIsWakeWordDetected(false);
    }, []);

    return {
        isListening,
        isWakeWordDetected,
        transcript,
        error,
        startListening,
        stopListening,
        resetWakeWord,
    };
};

export default useVoiceRecognition;