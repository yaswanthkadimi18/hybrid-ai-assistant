declare module '@picovoice/porcupine-react' {
    export interface PorcupineHook {
        keywordDetection: { label: string } | null;
        isListening: boolean;
        error: string | null;
        init: (accessKey: string, keywords: string[], options?: { publicPath?: string }) => Promise<void>;
        start: () => Promise<void>;
        stop: () => Promise<void>;
        release: () => Promise<void>;
    }

    export function usePorcupine(): PorcupineHook;
}