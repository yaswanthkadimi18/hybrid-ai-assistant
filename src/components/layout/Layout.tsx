import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAppSelector } from '../../store/store';
import { cn } from '../../utils/helpers';

const Layout: React.FC = () => {
    const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);

    return (
        <div className="h-screen overflow-hidden bg-gradient-to-br from-[#000000] via-[#0a0a0a] to-[#121212]">
            <Sidebar />
            <main className={cn(
                'h-full transition-all duration-300 overflow-hidden',
                sidebarOpen ? 'ml-64' : 'ml-20'
            )}>
                <div className="h-full overflow-hidden">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;