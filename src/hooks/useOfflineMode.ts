import { useState, useEffect } from 'react';

interface OfflineModeReturn {
    isOnline: boolean;
    isOffline: boolean;
    lastOnlineTime: Date | null;
    connectionType: string | null;
    checkConnection: () => boolean;
}

export const useOfflineMode = (): OfflineModeReturn => {
    const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
    const [lastOnlineTime, setLastOnlineTime] = useState<Date | null>(
        navigator.onLine ? new Date() : null
    );
    const [connectionType, setConnectionType] = useState<string | null>(null);

    useEffect(() => {
        // Get connection type if available
        if ('connection' in navigator) {
            const connection = (navigator as any).connection;
            if (connection) {
                setConnectionType(connection.effectiveType || connection.type);

                const updateConnectionType = () => {
                    setConnectionType(connection.effectiveType || connection.type);
                };

                connection.addEventListener('change', updateConnectionType);
                return () => connection.removeEventListener('change', updateConnectionType);
            }
        }
    }, []);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            setLastOnlineTime(new Date());
        };

        const handleOffline = () => {
            setIsOnline(false);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const checkConnection = (): boolean => {
        return navigator.onLine;
    };

    return {
        isOnline,
        isOffline: !isOnline,
        lastOnlineTime,
        connectionType,
        checkConnection,
    };
};

export default useOfflineMode;