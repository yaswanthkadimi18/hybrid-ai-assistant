import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UIState, Toast } from '../../types';

const initialState: UIState = {
    theme: 'dark',
    sidebarOpen: false,
    modalOpen: false,
    modalType: null,
    toast: null,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        toggleTheme: (state) => {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
        },
        setTheme: (state, action: PayloadAction<'dark' | 'light'>) => {
            state.theme = action.payload;
        },
        toggleSidebar: (state) => {
            state.sidebarOpen = !state.sidebarOpen;
        },
        setSidebarOpen: (state, action: PayloadAction<boolean>) => {
            state.sidebarOpen = action.payload;
        },
        openModal: (state, action: PayloadAction<string>) => {
            state.modalOpen = true;
            state.modalType = action.payload;
        },
        closeModal: (state) => {
            state.modalOpen = false;
            state.modalType = null;
        },
        showToast: (state, action: PayloadAction<Toast>) => {
            state.toast = action.payload;
        },
        hideToast: (state) => {
            state.toast = null;
        },
    },
});

export const {
    toggleTheme,
    setTheme,
    toggleSidebar,
    setSidebarOpen,
    openModal,
    closeModal,
    showToast,
    hideToast,
} = uiSlice.actions;

export default uiSlice.reducer;