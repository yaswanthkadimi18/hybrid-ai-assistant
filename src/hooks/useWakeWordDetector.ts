import { useEffect, useRef, useState } from "react";

interface Props {
    wakeWord?: string;
    onWakeWordDetected?: () => void;
}

export const useWakeWordDetector = ({
    wakeWord = "hey anvi",
    onWakeWordDetected,
}: Props) => {

    const recognitionRef = useRef<any>(null);
    const shouldRestartRef = useRef(true);
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {

        const SpeechRecognition =
            (window as any).SpeechRecognition ||
            (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.error("Speech recognition not supported");
            return;
        }

        const recognition = new SpeechRecognition();

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onstart = () => {
            console.log("🎤 Wake word listening started");
            setIsListening(true);
        };

        recognition.onend = () => {

            console.log("⚠️ Wake word listening stopped");

            setIsListening(false);

            // auto restart
            if (shouldRestartRef.current) {
                setTimeout(() => {
                    try {
                        recognition.start();
                    } catch (e) {
                        console.warn("Restart error", e);
                    }
                }, 500);
            }
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error:", event.error);
        };

        recognition.onresult = (event: any) => {

            let transcript = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }

            const text = transcript.toLowerCase().trim();

            console.log("Heard:", text);

            if (text.includes(wakeWord)) {

                console.log("🚀 Wake word detected!");

                shouldRestartRef.current = false;

                recognition.stop();

                onWakeWordDetected?.();
            }
        };

        recognitionRef.current = recognition;

        // Start listening safely
        try {
            recognition.start();
        } catch (error) {
            console.warn("Recognition already started");
        }

        return () => {
            shouldRestartRef.current = false;
            recognition.stop();
        };

    }, [wakeWord, onWakeWordDetected]);

    

    const stopListening = () => {
        shouldRestartRef.current = false;
        recognitionRef.current?.stop();
    };

    const startListening = () => {
        shouldRestartRef.current = true;
        try {
            recognitionRef.current?.start();
        } catch {
            console.warn("Already listening");
        }
    };

    return {
        startListening,
        stopListening,
        isListening,
    };
};