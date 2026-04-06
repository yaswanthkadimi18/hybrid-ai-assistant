declare module "react-speech-recognition" {

    export interface SpeechRecognitionOptions {
        continuous?: boolean
        language?: string
        interimResults?: boolean
        maxAlternatives?: number
    }

    export interface SpeechRecognitionHook {
        transcript: string
        interimTranscript: string
        finalTranscript: string
        listening: boolean
        resetTranscript: () => void
        browserSupportsSpeechRecognition: boolean
        isMicrophoneAvailable: boolean
    }

    export function useSpeechRecognition(): SpeechRecognitionHook

    const SpeechRecognition: {
        startListening: (options?: SpeechRecognitionOptions) => Promise<void>
        stopListening: () => Promise<void>
        abortListening: () => Promise<void>
        getRecognition: () => any
        browserSupportsSpeechRecognition: () => boolean
    }

    export default SpeechRecognition
}