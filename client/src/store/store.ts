import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import storage from 'redux-persist/lib/storage';
import { persistReducer, persistStore } from 'redux-persist';

// Reducers
import authReducer from './slices/authSlice';
import chatReducer from './slices/chatSlice';
import voiceReducer from './slices/voiceSlice';
import uiReducer from './slices/uiSlice';

// API Services
import { authApi } from '../services/authApi';
import { aiApi } from '../services/aiApi';
import { voiceApi } from '../services/voiceApi';

// Persist configuration - only persist auth and ui
const persistConfig = {
    key: 'root',
    storage,
    whitelist: ['auth', 'ui'], // Only persist auth and ui, not chat
};

const rootReducer = combineReducers({
    auth: authReducer,
    chat: chatReducer,
    voice: voiceReducer,
    ui: uiReducer,
    [authApi.reducerPath]: authApi.reducer,
    [aiApi.reducerPath]: aiApi.reducer,
    [voiceApi.reducerPath]: voiceApi.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'voice/setAudioBuffer'],
                ignoredPaths: ['voice.audioBuffer'],
            },
        }).concat(
            authApi.middleware,
            aiApi.middleware,
            voiceApi.middleware
        ),
});

setupListeners(store.dispatch);

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;