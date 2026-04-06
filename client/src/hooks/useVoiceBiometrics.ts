import { useState, useCallback, useRef } from 'react';
import Meyda from 'meyda';



interface VoiceFeatures {
    mfcc: number[]
    pitch: number
    energy: number
    zeroCrossingRate: number
    timestamp?: number
}

interface VoiceVerificationResult {
    success: boolean;
    confidence: number;
    message: string;
    threshold?: number;
}

interface UseVoiceBiometricsReturn {
    isRecording: boolean;
    error: string | null;
    audioLevel: number;
    extractVoiceFeatures: (audioBuffer: ArrayBuffer) => Promise<VoiceFeatures>;
    startRecording: () => Promise<MediaRecorder>;
    stopRecording: (mediaRecorder: MediaRecorder) => Promise<ArrayBuffer>;
    verifySpeaker: (storedFeatures: VoiceFeatures, newFeatures: VoiceFeatures) => Promise<VoiceVerificationResult>;
}

export const useVoiceBiometrics = (): UseVoiceBiometricsReturn => {
    const [isRecording, setIsRecording] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [audioLevel, setAudioLevel] = useState<number>(0);
    const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number>();

    const extractVoiceFeatures = useCallback(async (audioBuffer: ArrayBuffer) => {

        const audioContext = new AudioContext();
        const decoded = await audioContext.decodeAudioData(audioBuffer);
        const audioData = decoded.getChannelData(0);
        const bufferSize = 512
        const audioSlice = Float32Array.from(audioData.slice(0, bufferSize))
        const features = Meyda.extract(['mfcc', 'energy', 'zcr'], audioSlice);

        await audioContext.close()

        return {
            mfcc: features?.mfcc ?? [],           // if undefined → empty array
            pitch: 0,
            energy: features?.energy ?? 0,        // if undefined → 0
            zeroCrossingRate: features?.zcr ?? 0, // if undefined → 0
            timestamp: Date.now()
        }

    }, []);

    const startRecording = useCallback(async (): Promise<MediaRecorder> => {
        try {
            // Request microphone permission
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    channelCount: 1,
                    sampleRate: 16000,
                }
            });

            setMediaStream(stream);

            // Set up audio context for level monitoring
            const audioContext = new AudioContext();
            const analyser = audioContext.createAnalyser();
            const source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);
            analyser.fftSize = 256;

            audioContextRef.current = audioContext;
            analyserRef.current = analyser;

            // Start monitoring audio levels
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const updateAudioLevel = () => {
                if (analyserRef.current && isRecording) {
                    analyserRef.current.getByteFrequencyData(dataArray);
                    const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
                    setAudioLevel(average / 255); // Normalize to 0-1
                    animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
                }
            };
            updateAudioLevel();

            // Create media recorder with specific MIME type
            const options = { mimeType: 'audio/webm' };
            const mediaRecorder = new MediaRecorder(stream, options);

            // Set up data collection
            const chunks: BlobPart[] = [];
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            // Store chunks in a closure for later retrieval
            (mediaRecorder as any).chunks = chunks;

            // Start recording with timeslice to get data periodically
            mediaRecorder.start(100); // Collect data every 100ms

            setIsRecording(true);
            setError(null);

            return mediaRecorder;
        } catch (error) {
            console.error('Failed to start recording:', error);
            setError('Failed to access microphone. Please check permissions.');
            throw error;
        }
    }, [isRecording]);

    const stopRecording = useCallback((mediaRecorder: MediaRecorder): Promise<ArrayBuffer> => {
        return new Promise((resolve, reject) => {
            try {
                // Stop the audio level monitoring
                if (animationFrameRef.current) {
                    cancelAnimationFrame(animationFrameRef.current);
                }

                // Close audio context
                if (audioContextRef.current) {
                    audioContextRef.current.close();
                }

                // Set up onstop handler
                mediaRecorder.onstop = async () => {
                    try {
                        // Get the chunks that were collected
                        const chunks = (mediaRecorder as any).chunks || [];

                        if (chunks.length === 0) {
                            reject(new Error('No audio data recorded'));
                            return;
                        }

                        // Create blob from chunks
                        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                        const arrayBuffer = await audioBlob.arrayBuffer();

                        // Stop all tracks
                        if (mediaStream) {
                            mediaStream.getTracks().forEach(track => {
                                track.stop();
                            });
                            setMediaStream(null);
                        }

                        setAudioLevel(0);
                        setIsRecording(false);
                        resolve(arrayBuffer);
                    } catch (error) {
                        reject(error);
                    }
                };

                // Stop the recording
                mediaRecorder.stop();
            } catch (error) {
                reject(error);
            }
        });
    }, [mediaStream]);

    const verifySpeaker = useCallback(async (
        storedFeatures: VoiceFeatures,
        newFeatures: VoiceFeatures
    ): Promise<VoiceVerificationResult> => {

        // Step 1 - Get MFCC arrays from both
        const storedMfcc = storedFeatures.mfcc
    const newMfcc = newFeatures.mfcc

    // Step 2 - Calculate cosine similarity
    const cosineSimilarity = (a: number[], b: number[]) => {
            const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0)
            const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0))
            const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0))
            return dotProduct / (magnitudeA * magnitudeB)
        }

        // Step 3 - Calculate similarity score
        const similarity = cosineSimilarity(newMfcc, storedMfcc)

        // Step 4 - Set threshold
        const threshold = 0.8

        // Step 5 - Return result
        return {
            success: similarity > threshold,
            confidence: similarity,
            message: similarity > threshold ? 'same person' : 'different person',
            threshold
        }
    }, [])

    return {
        isRecording,
        error,
        audioLevel,
        extractVoiceFeatures,
        startRecording,
        stopRecording,
        verifySpeaker,
    };
};

export default useVoiceBiometrics;