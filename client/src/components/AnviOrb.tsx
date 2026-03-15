import React from "react";
import { useLocation } from "react-router-dom";
import { MicrophoneIcon } from "@heroicons/react/24/outline";
import { useVoiceAssistant } from "../hooks/useVoiceAssitant";
import { theme } from "../styles/theme";

const AnviOrb: React.FC = () => {

    const { isAwake, manualWake } = useVoiceAssistant();
    const location = useLocation();

    /* Disable orb on voice assistant page */

    if (location.pathname === "/voice-assistant") return null;

    return (

        <div className="fixed bottom-8 right-8 z-[9999] flex flex-col items-center">

            <div
                onClick={manualWake}
                className="w-16 h-16 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300"
                style={{
                    background: isAwake
                        ? theme.colors.primary[500]
                        : theme.colors.dark.mediumGray,
                    boxShadow: isAwake
                        ? `0 0 40px ${theme.colors.purple.glow}`
                        : "0 0 10px rgba(0,0,0,0.3)",
                    transform: isAwake ? "scale(1.1)" : "scale(1)",
                    animation: isAwake ? "pulse 1.5s infinite" : "none",
                }}
            >

                <MicrophoneIcon className="w-7 h-7 text-white" />

            </div>

        </div>

    );
};

export default AnviOrb;