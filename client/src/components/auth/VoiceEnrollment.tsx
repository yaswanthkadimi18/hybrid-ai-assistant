import React, { useState } from 'react';
import { MicrophoneIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import Button from '../ui/Button';
import Card from '../ui/Card';

interface VoiceEnrollmentProps {
    onEnrollmentComplete?: () => void;
}

const VoiceEnrollment: React.FC<VoiceEnrollmentProps> = ({ onEnrollmentComplete }) => {
    const [step, setStep] = useState(1);
    const [isRecording, setIsRecording] = useState(false);

    const handleStartRecording = () => {
        setIsRecording(true);
        // Simulate recording for 3 seconds
        setTimeout(() => {
            setIsRecording(false);
            if (step < 3) {
                setStep(step + 1);
            } else {
                onEnrollmentComplete?.();
            }
        }, 3000);
    };

    return (
        <Card className="p-6 max-w-md mx-auto">
            <h2 className="text-2xl font-bold mb-4">Voice Enrollment</h2>
            <p className="text-gray-400 mb-6">Step {step} of 3: Please read the following phrase</p>

            <div className="bg-white/5 p-4 rounded-lg mb-6">
                <p className="text-center text-lg">
                    {step === 1 && "The quick brown fox jumps over the lazy dog"}
                    {step === 2 && "I am enrolling my voice with ANVI"}
                    {step === 3 && "This is my unique voice signature"}
                </p>
            </div>

            <div className="flex justify-center mb-6">
                <Button
                    onClick={handleStartRecording}
                    variant={isRecording ? 'danger' : 'primary'}
                    leftIcon={<MicrophoneIcon className="w-5 h-5" />}
                    disabled={isRecording}
                >
                    {isRecording ? 'Recording...' : 'Start Recording'}
                </Button>
            </div>

            <div className="flex justify-center gap-2">
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`w-3 h-3 rounded-full ${i < step ? 'bg-green-500' : i === step ? 'bg-[#00d4ff] animate-pulse' : 'bg-gray-600'
                            }`}
                    />
                ))}
            </div>
        </Card>
    );
};

export default VoiceEnrollment;