import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeftIcon,
    WifiIcon,
    SignalSlashIcon,
    PowerIcon,
    MoonIcon,
    CommandLineIcon,
    ClockIcon,
    CalendarIcon,
    ComputerDesktopIcon,
    DocumentTextIcon,
    SpeakerWaveIcon,
    SpeakerXMarkIcon,
} from "@heroicons/react/24/outline";

import SpeechRecognition, {
    useSpeechRecognition,
} from "react-speech-recognition";

import { useSendMessageMutation } from "../services/aiApi";
import { useAppDispatch, useAppSelector } from "../store/store";
import { showToast } from "../store/slices/uiSlice";
import {
    saveCommand,
    clearSessionCommands,
    setAssistantText,
    setIsAwake,
    setIsSleeping,
    Command
} from "../store/slices/voiceSlice";

import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { theme } from "../styles/theme";

interface FrequencyVisualizationProps {
    audioFrequency: number[]
    showWaveform: boolean
}

const FrequencyVisualization = ({ audioFrequency, showWaveform }: FrequencyVisualizationProps) => {
    const bars = 40;
    const frequencies = audioFrequency.length ? audioFrequency : Array(bars).fill(0);

    return (
        <div className="relative w-full max-w-3xl mx-auto mb-8">
            {/* Glow effect behind frequency bars */}
            <div
                className="absolute inset-0 blur-3xl opacity-30"
                style={{
                    background: `linear-gradient(180deg, ${theme.colors.purple.vibrant} 0%, transparent 100%)`
                }}
            />

            {/* Frequency bars container */}
            <div className="relative flex items-center justify-center gap-[3px] h-32">
                {frequencies.slice(0, bars).map((level, i) => {
                    const position = i / bars;
                    const waveEffect = Math.sin(position * Math.PI * 2) * 0.3 + 0.7;
                    const height = showWaveform ?
                        Math.max(4, level * 80 * waveEffect) :
                        Math.max(2, Math.sin(position * Math.PI) * 10);

                    const barColor = showWaveform
                        ? `linear-gradient(180deg, ${theme.colors.purple.vibrant}, ${theme.colors.purple.soft})`
                        : `linear-gradient(180deg, ${theme.colors.dark.mediumGray}, ${theme.colors.dark.lightGray})`;

                    return (
                        <div
                            key={i}
                            className="relative group"
                            style={{
                                height: '100%',
                                display: 'flex',
                                alignItems: 'flex-end',
                            }}
                        >
                            <div
                                className="w-1.5 rounded-t-full transition-all duration-75"
                                style={{
                                    height: `${height}px`,
                                    background: barColor,
                                    opacity: showWaveform ? 0.8 + (level * 0.2) : 0.3,
                                    boxShadow: showWaveform ? `0 0 10px ${theme.colors.purple.glow}` : 'none',
                                }}
                            />

                            {showWaveform && level > 0.3 && (
                                <div
                                    className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full animate-ping"
                                    style={{
                                        background: theme.colors.purple.vibrant,
                                        opacity: level * 0.8,
                                    }}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Voice activity indicator */}
            {showWaveform && (
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-2">
                    <div className="flex gap-1">
                        <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                        <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse delay-75" />
                        <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse delay-150" />
                    </div>
                    <span className="text-xs text-purple-400/70">Voice detected</span>
                </div>
            )}
        </div>
    );
};

const VoiceAssistantPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);
    const isAwake = useAppSelector((state) => state.voice.isAwake);
    const isSleeping = useAppSelector((state) => state.voice.isSleeping);
    const assistantText = useAppSelector((state) => state.voice.assistantText);

    const [isProcessing, setIsProcessing] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [audioLevel, setAudioLevel] = useState(0);
    const [audioFrequency, setAudioFrequency] = useState<number[]>([]);
    const [noiseGate, setNoiseGate] = useState(0.01); // Lowered threshold
    const [isMuted, setIsMuted] = useState(false);
    const [showWaveform, setShowWaveform] = useState(false);// For debugging

    const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const animationFrameRef = useRef<number>();
    const wakeWordDetectedRef = useRef(false);
    const lastProcessedCommandRef = useRef<string>("");
    const lastProcessTimeRef = useRef<number>(0);
    const wakeWordTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const [sendMessage] = useSendMessageMutation();

    const {
        transcript,
        interimTranscript,
        finalTranscript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
    } = useSpeechRecognition();

    /* AUDIO ANALYZER FOR FREQUENCY VISUALIZATION */
    const setupAudioAnalyzer = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);

            analyserRef.current.fftSize = 256;
            const bufferLength = analyserRef.current.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            const frequencyArray = new Uint8Array(bufferLength);

            microphoneRef.current.connect(analyserRef.current);

            const updateFrequency = () => {
                if (!analyserRef.current) return;

                analyserRef.current.getByteFrequencyData(dataArray);
                analyserRef.current.getByteFrequencyData(frequencyArray);

                let sum = 0;
                for (let i = 0; i < bufferLength; i++) {
                    sum += dataArray[i];
                }
                const average = sum / bufferLength / 255;

                const filteredLevel = average > noiseGate ? average : 0;
                setAudioLevel(filteredLevel);
                setShowWaveform(filteredLevel > 0);

                const freqData: number[] = [];
                for (let i = 0; i < bufferLength; i += 4) {
                    freqData.push(frequencyArray[i] / 255);
                }
                setAudioFrequency(freqData);

                animationFrameRef.current = requestAnimationFrame(updateFrequency);
            };

            updateFrequency();
        } catch (error) {
            console.error("Failed to setup audio analyzer:", error);
        }
    }, [noiseGate]);

    /* CLEANUP AUDIO ANALYZER */
    useEffect(() => {
        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            if (microphoneRef.current) {
                microphoneRef.current.disconnect();
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    /* ONLINE STATUS MONITORING */
    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    /* SLEEP TIMER MANAGEMENT */
    const resetSleepTimer = useCallback(() => {
        if (sleepTimerRef.current) {
            clearTimeout(sleepTimerRef.current);
        }

        if (isAwake && !isSleeping) {
            sleepTimerRef.current = setTimeout(() => {
                goToSleep();
            }, 30000);
        }
    }, [isAwake, isSleeping]);

    const goToSleep = useCallback(() => {
        if (isAwake) {
            dispatch(setIsAwake(false));
            dispatch(setIsSleeping(true));
            setShowWaveform(false);
            if (sleepTimerRef.current) {
                clearTimeout(sleepTimerRef.current);
            }
        }
    }, [isAwake, dispatch]);

    const wakeUp = useCallback(() => {
        if (!isAwake || isSleeping) {
            dispatch(setIsAwake(true));
            dispatch(setIsSleeping(false));
            resetSleepTimer();
            setupAudioAnalyzer();
            wakeWordDetectedRef.current = true;

            // Clear any pending wake word timeout
            if (wakeWordTimeoutRef.current) {
                clearTimeout(wakeWordTimeoutRef.current);
            }

            speak("Hello. I am Ammai. How can I help you?");
        }
    }, [isAwake, isSleeping, dispatch, resetSleepTimer, setupAudioAnalyzer]);

    /* INITIAL SETUP */
    useEffect(() => {
        dispatch(clearSessionCommands());
        dispatch(setIsAwake(false));
        dispatch(setIsSleeping(true));
        setupAudioAnalyzer();
    }, [dispatch, setupAudioAnalyzer]);

    /* START MICROPHONE */
    useEffect(() => {
        if (!browserSupportsSpeechRecognition) {
            dispatch(
                showToast({
                    type: "error",
                    message: "Speech recognition not supported",
                })
            );
            return;
        }

        const startListening = () => {
            try {
                SpeechRecognition.startListening({
                    continuous: true,
                    interimResults: true,
                    language: "en-IN", // ← change from en-US to en-IN
                })
            } catch (error) {
                console.error("Failed to start microphone:", error)
            }
        }

        const timer = setTimeout(startListening, 1000);

        const interval = setInterval(() => {
            if (!listening) {
                try {
                    startListening();
                } catch (error) {
                    // Ignore
                }
            }
        }, 5000);

        return () => {
            clearTimeout(timer);
            clearInterval(interval);
            SpeechRecognition.stopListening();
        };
    }, [browserSupportsSpeechRecognition, listening, dispatch]);

    /* WAKE WORD DETECTION - FIXED VERSION */
    useEffect(() => {
        const text = (transcript + " " + interimTranscript).toLowerCase().trim();

        if (window.speechSynthesis.speaking) return

        if (text.length < 4) return

        // Check for wake word - regardless of audio level for testing
        if (text.includes("hey anvi") ||
            text.includes("hai anvi") ||
            text.includes("hey ammai") ||
            text.includes("hi ammai") ||
            text.includes("hi amma") ||
            text.includes("hey amma") ||
            text.includes("hi am i") ||
            text.includes("hey am i") ||  // ← add this too
            text.includes("hai am i")) {

            if (isSleeping) {
                wakeUp();
                setTimeout(() => {
                    resetTranscript();
                }, 300);
                return;
            }

            if (!isAwake && !isSleeping) {
                wakeUp();
                setTimeout(() => {
                    resetTranscript();
                }, 300);
            }
        }

        // Reset sleep timer on any speech when awake
        if (isAwake && text.length > 0) {
            resetSleepTimer();
        }
    }, [transcript, interimTranscript, audioLevel, isAwake, isSleeping, wakeUp, resetSleepTimer, resetTranscript]);

    /* PROCESS FINAL COMMANDS */
    useEffect(() => {
        if (!isAwake) return;
        if (!finalTranscript) return;

        if (window.speechSynthesis.speaking) return

        const command = finalTranscript.toLowerCase().trim();
        if (command.length < 3) return;

        const now = Date.now();
        if (command === lastProcessedCommandRef.current && now - lastProcessTimeRef.current < 2000) {
            return;
        }

        lastProcessedCommandRef.current = command;
        lastProcessTimeRef.current = now;

        processCommand(command);
        resetTranscript();
        resetSleepTimer();
    }, [finalTranscript, isAwake]);

    /* OPEN APPLICATION FUNCTION */
    const openApplication = (appName: string) => {
        try {
            if (navigator.userAgent.includes("Windows")) {
                if (appName.includes("chrome")) {
                    window.open("https://www.google.com", "_blank");
                } else if (appName.includes("vs code") || appName.includes("vscode")) {
                    window.location.href = "vscode://";
                } else if (appName.includes("files") || appName.includes("file explorer")) {
                    window.location.href = "file:///";
                }
            } else if (navigator.userAgent.includes("Mac")) {
                if (appName.includes("chrome")) {
                    window.open("https://www.google.com", "_blank");
                } else if (appName.includes("vs code") || appName.includes("vscode")) {
                    window.location.href = "vscode://";
                } else if (appName.includes("files") || appName.includes("finder")) {
                    window.location.href = "file:///";
                }
            } else {
                if (appName.includes("chrome")) {
                    window.open("https://www.google.com", "_blank");
                } else if (appName.includes("files")) {
                    window.location.href = "file:///";
                }
            }
            speak(`Opening ${appName}`);
        } catch (error) {
            speak(`Sorry, I couldn't open ${appName}.`);
        }
    };

    /* SPEAK FUNCTION */
    const speak = (text: string) => {
        if (isMuted) return

        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel()
        }

        // ✅ Stop listening while speaking
        SpeechRecognition.stopListening()

        const utter = new SpeechSynthesisUtterance(text)
        utter.rate = user?.preferences?.voiceSpeed || 1
        utter.pitch = user?.preferences?.voicePitch || 1
        utter.onstart = () => dispatch(setAssistantText(text))
        utter.onend = () => {
            setTimeout(() => {
                dispatch(setAssistantText(""))
                // ✅ Resume listening after speaking
                SpeechRecognition.startListening({
                    continuous: true,
                    interimResults: true,
                    language: "en-IN"
                })
                // ✅ Clear transcript to avoid processing ANVI's own words
                resetTranscript()
            }, 500)
        }
        window.speechSynthesis.speak(utter)
    }

    /* PROCESS COMMAND */
    const processCommand = async (command: string) => {
        if (isProcessing) return;

        const newCommand: Command = {
            command,
            timestamp: new Date().toISOString(),
            status: 'processing'
        };
        dispatch(saveCommand(newCommand));

        if (command.includes("go to sleep") || command.includes("sleep now")) {
            speak("Going to sleep mode. Say Hey Anvi to wake me up.");
            goToSleep();
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response: "Going to sleep mode"
            }));
            return;
        }

        if (command.includes("open")) {
            if (command.includes("chrome") || command.includes("google chrome")) {
                openApplication("chrome");
                return;
            }
            if (command.includes("vs code") || command.includes("vscode") || command.includes("visual studio code")) {
                openApplication("vs code");
                return;
            }
            if (command.includes("files") || command.includes("file explorer") || command.includes("my files")) {
                openApplication("files");
                return;
            }
        }

        if (command.includes("go to files") || command.includes("show files")) {
            openApplication("files");
            return;
        }

        if (command.includes("time") ||
            command.includes("what is the time") ||
            command.includes("current time")) {
            const timeString = `The time is ${new Date().toLocaleTimeString()}`;
            speak(timeString);
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response: timeString
            }));
            return;
        }

        if (command.includes("date") ||
            command.includes("what date") ||
            command.includes("today's date")) {
            const dateString = `Today is ${new Date().toDateString()}`;
            speak(dateString);
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response: dateString
            }));
            return;
        }

        if (command.includes("how are you")) {
            const response = "I'm doing great! Thanks for asking. How can I help you?";
            speak(response);
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response
            }));
            return;
        }

        if (command.includes("your name") || command.includes("who are you")) {
            const response = "My name is ANVI, your voice assistant";
            speak(response);
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response
            }));
            return;
        }

        if (command.includes("thank")) {
            const response = "You're welcome!";
            speak(response);
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response
            }));
            return;
        }

        if (command.includes("open chat")) {
            navigate("/chat");
            speak("Opening chat");
            return;
        }

        if (command.includes("open camera")) {
            // For web — open browser camera
            window.open("https://webcamtests.com", "_blank")
            speak("Opening camera")
            return
        }

        if (command.includes("open gallery") || command.includes("open photos")) {
            // For web — open file picker
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'image/*'
            input.click()
            speak("Opening gallery")
            return
        }

        if (command.includes("play music")) {
            window.open("https://open.spotify.com", "_blank")
            speak("Opening music player")
            return
        }

        if (isOnline) {
            setIsProcessing(true);

            try {
                const response = await sendMessage({
                    message: command,
                    mode: "voice",
                }).unwrap();

                if (response?.response) {
                    speak(response.response);
                    dispatch(saveCommand({
                        ...newCommand,
                        status: 'completed',
                        response: response.response
                    }));
                }
            } catch (error) {
                const errorMessage = "Sorry, I couldn't connect to the AI service. Please try again.";
                speak(errorMessage);
                dispatch(saveCommand({
                    ...newCommand,
                    status: 'failed',
                    response: errorMessage
                }));
            } finally {
                setIsProcessing(false);
            }
        } else {
            const fallbackResponse = "I'm offline. I can help with time, date, open files, camera, gallery or music."
            speak(fallbackResponse);
            dispatch(saveCommand({
                ...newCommand,
                status: 'completed',
                response: fallbackResponse
            }));
        }
    };

    /* CLEANUP */
    useEffect(() => {
        return () => {
            if (sleepTimerRef.current) {
                clearTimeout(sleepTimerRef.current);
            }
            if (wakeWordTimeoutRef.current) {
                clearTimeout(wakeWordTimeoutRef.current);
            }
            SpeechRecognition.stopListening();
        };
    }, []);

    return (
        <div
            className="h-screen flex flex-col overflow-hidden"
            style={{
                background: `linear-gradient(135deg, ${theme.colors.dark.black}, ${theme.colors.dark.charcoal})`,
            }}
        >
            {/* Animated background with purple glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute top-20 left-10 w-96 h-96 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"
                    style={{ backgroundColor: theme.colors.purple.vibrant }}
                />
                <div
                    className="absolute bottom-20 right-10 w-[500px] h-[500px] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"
                    style={{ backgroundColor: theme.colors.purple.deep }}
                />
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full mix-blend-multiply filter blur-3xl opacity-10"
                    style={{ backgroundColor: theme.colors.purple.soft }}
                />
            </div>

            {/* Header */}
            <header
                className="relative z-10 m-4 p-4 border rounded-2xl backdrop-blur-xl"
                style={{
                    background: 'rgba(0,0,0,0.3)',
                    borderColor: theme.colors.dark.lightGray,
                }}
            >
                <div className="flex justify-between items-center">
                    <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<ArrowLeftIcon className="w-5 h-5" />}
                        onClick={() => navigate("/mode-selection")}
                        className="hover:bg-white/10 transition-all text-white/70 hover:text-white"
                    >
                        Back
                    </Button>

                    <div className="flex items-center gap-3">
                        {/* Noise Gate Control */}
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-xl border"
                            style={{ borderColor: theme.colors.dark.lightGray }}>
                            <button
                                onClick={() => setIsMuted(!isMuted)}
                                className="text-white/60 hover:text-white/90 transition"
                            >
                                {isMuted ? (
                                    <SpeakerXMarkIcon className="w-4 h-4" />
                                ) : (
                                    <SpeakerWaveIcon className="w-4 h-4" />
                                )}
                            </button>
                            <input
                                type="range"
                                min="0.01"
                                max="0.1"
                                step="0.01"
                                value={noiseGate}
                                onChange={(e) => setNoiseGate(parseFloat(e.target.value))}
                                className="w-20 h-1 rounded-lg appearance-none cursor-pointer"
                                style={{
                                    background: `linear-gradient(90deg, ${theme.colors.purple.vibrant} 0%, ${theme.colors.purple.soft} 100%)`,
                                }}
                                title="Noise gate threshold"
                            />
                        </div>

                        {/* Online Status */}
                        <div
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-xl border transition-all ${isOnline
                                ? 'bg-green-500/10 text-green-400 border-green-500/30'
                                : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                                }`}
                            style={{ borderColor: isOnline ? theme.colors.accent.success : theme.colors.accent.warning }}
                        >
                            {isOnline ? (
                                <WifiIcon className="w-4 h-4" />
                            ) : (
                                <SignalSlashIcon className="w-4 h-4" />
                            )}
                            <span className="text-sm font-medium">
                                {isOnline ? "Online" : "Offline"}
                            </span>
                        </div>

                        {/* Wake/Sleep Buttons */}
                        {!isAwake && !isSleeping && (
                            <Button
                                variant="primary"
                                size="sm"
                                leftIcon={<PowerIcon className="w-4 h-4" />}
                                onClick={() => {
                                    wakeUp();
                                    speak("Hello. How can I help you?");
                                }}
                                className="bg-purple-500/20 text-purple-400 border-purple-500/30 hover:bg-purple-500/30"
                                style={{ borderColor: theme.colors.purple.vibrant }}
                            >
                                Wake Up
                            </Button>
                        )}

                        {isAwake && (
                            <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<MoonIcon className="w-4 h-4" />}
                                onClick={goToSleep}
                                className="bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30"
                                style={{ borderColor: theme.colors.accent.error }}
                            >
                                Sleep
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center relative z-10 pb-16">
                <div className="text-center space-y-6 max-w-4xl mx-auto px-4">

                    {/* Frequency Visualization */}
                    <FrequencyVisualization
                        audioFrequency={audioFrequency}
                        showWaveform={showWaveform}
                    />

                    {/* Status Message with Purple Theme */}
                    <h2 className="text-3xl font-light mt-4 animate-fade-in"
                        style={{ color: theme.colors.purple.soft }}>
                        {isSleeping && (
                            <span className="flex items-center justify-center gap-3">
                                <MoonIcon className="w-8 h-8" style={{ color: theme.colors.purple.vibrant }} />
                                <span>Anvi is sleeping... Say <span style={{ color: theme.colors.purple.vibrant }}>"Hey Anvi"</span> to wake me up</span>
                            </span>
                        )}

                        {!isAwake && !isSleeping && (
                            <span className="flex items-center justify-center gap-3">
                                <CommandLineIcon className="w-8 h-8" style={{ color: theme.colors.purple.vibrant }} />
                                <span>Say <span style={{ color: theme.colors.purple.vibrant }}>"Hey Anvi"</span> to wake me up</span>
                            </span>
                        )}

                        {isAwake && !isProcessing && (
                            <span className="flex items-center justify-center gap-3">
                                <span className="relative flex h-4 w-4">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                                        style={{ backgroundColor: theme.colors.purple.vibrant }}></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4"
                                        style={{ backgroundColor: theme.colors.purple.soft }}></span>
                                </span>
                                <span style={{ color: showWaveform ? theme.colors.purple.vibrant : theme.colors.purple.soft }}>
                                    {showWaveform ? "I can hear you..." : "Listening..."}
                                </span>
                            </span>
                        )}

                        {isProcessing && (
                            <span className="flex items-center justify-center gap-3">
                                <span className="relative flex h-4 w-4">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                                        style={{ backgroundColor: theme.colors.purple.deep }}></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4"
                                        style={{ backgroundColor: theme.colors.purple.vibrant }}></span>
                                </span>
                                <span style={{ color: theme.colors.purple.vibrant }}>Processing your request...</span>
                            </span>
                        )}
                    </h2>

                    {/* Assistant Response Card */}
                    {assistantText && !isSleeping && (
                        <Card className="max-w-2xl mx-auto p-6 backdrop-blur-xl animate-slide-up border border-purple-900/30 bg-black/40 hover:border-purple-500/50 transition-all">
                            <div className="flex items-start gap-4">
                                <div
                                    className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                                    style={{
                                        background: `linear-gradient(135deg, ${theme.colors.purple.vibrant}, ${theme.colors.purple.deep})`,
                                        boxShadow: `0 0 20px ${theme.colors.purple.glow}`,
                                    }}
                                >
                                    <span className="text-white font-bold text-lg">AI</span>
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="text-gray-200 text-lg leading-relaxed">{assistantText}</p>
                                    <div className="flex items-center gap-2 mt-3 text-xs text-purple-400">
                                        <ClockIcon className="w-3 h-3" />
                                        <span>{new Date().toLocaleTimeString()}</span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* Quick Commands Grid */}
                    {isAwake && !isProcessing && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mt-8 animate-fade-in">
                            {[
                                { icon: ClockIcon, label: 'Time', command: 'what time is it', color: theme.colors.purple.vibrant },
                                { icon: CalendarIcon, label: 'Date', command: 'what is the date', color: theme.colors.purple.soft },
                                { icon: ComputerDesktopIcon, label: 'Chrome', command: 'open chrome', color: theme.colors.purple.vibrant },
                                { icon: DocumentTextIcon, label: 'Files', command: 'open files', color: theme.colors.purple.soft },
                            ].map((item, idx) => (
                                <div
                                    key={idx}
                                    className="p-4 rounded-xl backdrop-blur-xl border border-gray-800 transition-all cursor-pointer group hover:scale-105 hover:border-purple-500/50"
                                    style={{
                                        background: 'rgba(0,0,0,0.3)',
                                    }}
                                    onClick={() => processCommand(item.command)}
                                >
                                    <item.icon
                                        className="w-6 h-6 mx-auto mb-2 group-hover:scale-110 transition"
                                        style={{ color: item.color }}
                                    />
                                    <span className="text-sm text-gray-300">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Custom animations */}
            <style>{`
                @keyframes slide-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-slide-up {
                    animation: slide-up 0.5s ease-out;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
            `}</style>
        </div>
    );
};

export default VoiceAssistantPage;