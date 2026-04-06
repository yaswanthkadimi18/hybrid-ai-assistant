import { useState, useEffect, useCallback, useRef } from 'react';

interface UseVoiceRecognitionProps {
    wakeWord?: string;
    onWakeWordDetected?: () => void;
    onCommand?: (command: string) => void;
    continuous?: boolean; // Add continuous option
}

interface UseVoiceRecognitionReturn {
    isListening: boolean;
    transcript: string;
    error: string | null;
    startListening: () => void;
    stopListening: () => void;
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
    continuous = true, // Default to true for voice assistant, false for login
}: UseVoiceRecognitionProps = {}): UseVoiceRecognitionReturn => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [wakeWordDetected, setWakeWordDetected] = useState(false);

    const recognitionRef = useRef<any>(null);
    const shouldRestartRef = useRef(false);

    useEffect(() => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            setError('Speech recognition is not supported in this browser');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = continuous; // Use the continuous prop
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onstart = () => {
            console.log('🎤 Recognition started');
            setIsListening(true);
            shouldRestartRef.current = continuous; // Set restart flag based on continuous
        };

        recognitionRef.current.onend = () => {
            console.log('🎤 Recognition ended');
            setIsListening(false);

            // Auto-restart if continuous mode and we should restart
            if (shouldRestartRef.current && continuous) {
                try {
                    recognitionRef.current?.start();
                } catch (e) {
                    console.log('Auto-restart failed');
                }
            }
        };

        recognitionRef.current.onerror = (event: any) => {
            if (event.error !== 'no-speech') {
                console.error('Recognition error:', event.error);
                setError(event.error);
            }

            // Don't restart on error if not continuous
            if (event.error === 'aborted' || event.error === 'no-speech') {
                // These are normal, ignore
                return;
            }
        };

        recognitionRef.current.onresult = (event: any) => {
            const last = event.results.length - 1;
            const text = event.results[last][0].transcript.toLowerCase();
            setTranscript(text);

            // Check for wake word
            if (!wakeWordDetected && text.includes(wakeWord)) {
                console.log('🔊 Wake word detected');
                setWakeWordDetected(true);
                onWakeWordDetected?.();

                // Extract command after wake word
                const command = text.replace(wakeWord, '').trim();
                if (command) {
                    onCommand?.(command);
                }
            }
            // Process as command if wake word already detected
            else if (wakeWordDetected) {
                onCommand?.(text);
            }
        };

        return () => {
            shouldRestartRef.current = false;
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) { }
            }
        };
    }, [wakeWord, wakeWordDetected, onWakeWordDetected, onCommand, continuous]);

    const startListening = useCallback(() => {
        if (recognitionRef.current && !isListening) {
            try {
                recognitionRef.current.start();
                shouldRestartRef.current = continuous;
            } catch (err) {
                console.error('Failed to start:', err);
            }
        }
    }, [isListening, continuous]);

    const stopListening = useCallback(() => {
        shouldRestartRef.current = false;
        if (recognitionRef.current && isListening) {
            try {
                recognitionRef.current.stop();
                setWakeWordDetected(false);
            } catch (err) {
                console.error('Failed to stop:', err);
            }
        }
    }, [isListening]);

    return {
        isListening,
        transcript,
        error,
        startListening,
        stopListening,
    };
};

export default useVoiceRecognition;