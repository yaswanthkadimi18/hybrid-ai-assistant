import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserIcon, PhoneIcon, LockClosedIcon, MicrophoneIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useCompleteRegistrationMutation } from '../services/authApi';
import { useVoiceBiometrics } from '../hooks/useVoiceBiometrics';
import { useAppDispatch } from '../store/store';
import { showToast } from '../store/slices/uiSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import VoiceVisualizer from '../components/voice/VoiceVisualizer';

const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    phone: z.number(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [step, setStep] = useState<'details' | 'voice'>('details');
    const [formData, setFormData] = useState<RegisterFormData | null>(null);

    const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const [completeRegistration, { isLoading: registerLoading }] = useCompleteRegistrationMutation();

    const {
        startRecording,
        stopRecording,
        isRecording,
        audioLevel,
        extractVoiceFeatures
    } = useVoiceBiometrics();

    const [voiceSamples, setVoiceSamples] = useState<ArrayBuffer[]>([]);
    const [recordingStep, setRecordingStep] = useState(0);

    // Use ref to track current samples to avoid closure issues
    const samplesRef = useRef<ArrayBuffer[]>([]);

    // Update ref whenever voiceSamples changes
    React.useEffect(() => {
        samplesRef.current = voiceSamples;
    }, [voiceSamples]);

    // Just validate and store form data, don't create account yet
    const onDetailsSubmit = (data: RegisterFormData) => {
        setFormData(data);
        setStep('voice');
        dispatch(showToast({
            type: 'success',
            message: 'Details verified! Now enroll your voice.',
        }));
    };

    const recordVoiceSample = async () => {
        if (!formData) {
            dispatch(showToast({
                type: 'error',
                message: 'Please fill in your details first',
            }));
            return;
        }

        try {
            const mediaRecorder = await startRecording();

            dispatch(showToast({
                type: 'info',
                message: `Recording sample ${recordingStep + 1}/3... Speak clearly`,
            }));

            // Record for 3 seconds
            setTimeout(async () => {
                try {
                    const audioBuffer = await stopRecording(mediaRecorder);

                    if (audioBuffer.byteLength === 0) {
                        throw new Error('No audio data recorded');
                    }

                    // Update state with new sample
                    const newVoiceSamples = [...voiceSamples, audioBuffer];
                    setVoiceSamples(newVoiceSamples);
                    const newStep = recordingStep + 1;
                    setRecordingStep(newStep);

                    dispatch(showToast({
                        type: 'success',
                        message: `Sample ${newStep} recorded successfully!`,
                    }));

                    // Check if we have all 3 samples using the updated array
                    if (newVoiceSamples.length === 3) {
                        // Small delay to ensure state is updated
                        setTimeout(() => {
                            enrollVoicePrint();
                        }, 500);
                    }
                } catch (error) {
                    dispatch(showToast({
                        type: 'error',
                        message: 'Failed to process recording',
                    }));
                }
            }, 3000);
        } catch (error) {
            dispatch(showToast({
                type: 'error',
                message: 'Failed to access microphone. Please check permissions.',
            }));
        }
    };

    const enrollVoicePrint = async () => {
        // Use ref to get latest samples
        const currentSamples = samplesRef.current;

        // Double-check we have formData and samples
        if (!formData) {
            dispatch(showToast({
                type: 'error',
                message: 'Missing user information. Please go back and try again.',
            }));
            return;
        }

        if (currentSamples.length < 3) {
            dispatch(showToast({
                type: 'error',
                message: `Please record all 3 voice samples first. Currently have ${currentSamples.length}/3.`,
            }));
            return;
        }

        // Check sample sizes
        for (let i = 0; i < currentSamples.length; i++) {
            if (currentSamples[i].byteLength < 1000) { // Less than 1KB is probably too small
                dispatch(showToast({
                    type: 'error',
                    message: `Sample ${i + 1} is too short. Please record again.`,
                }));
                return;
            }
        }

        try {
            dispatch(showToast({
                type: 'info',
                message: 'Creating your account and enrolling voice...',
            }));

            // Extract voice features from all samples
            const voiceFeaturesPromises = currentSamples.map(buffer =>
                extractVoiceFeatures(buffer)
            );
            const voiceFeaturesArray = await Promise.all(voiceFeaturesPromises);

            // Use the first sample's features for simplicity
            // Average all 3 samples for better accuracy
            const averageMfcc = voiceFeaturesArray[0].mfcc.map((_, i) =>
                voiceFeaturesArray.reduce((sum, f) => sum + f.mfcc[i], 0) / voiceFeaturesArray.length
            )

            const voiceFeatures = {
                mfcc: averageMfcc,
                energy: voiceFeaturesArray.reduce((sum, f) => sum + f.energy, 0) / voiceFeaturesArray.length,
                zeroCrossingRate: voiceFeaturesArray.reduce((sum, f) => sum + f.zeroCrossingRate, 0) / voiceFeaturesArray.length,
                pitch: 0,
                timestamp: Date.now()
            }

            // Convert audio buffers to base64 for sending to backend
            const samplesForBackend = await Promise.all(currentSamples.map(async (buffer) => {
                // Convert ArrayBuffer to base64
                const base64 = await new Promise<string>((resolve) => {
                    const blob = new Blob([buffer], { type: 'audio/webm' });
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                            // Remove the data URL prefix
                            const base64Data = reader.result.split(',')[1];
                            resolve(base64Data);
                        }
                    };
                    reader.readAsDataURL(blob);
                });

                return {
                    audioBuffer: base64,
                    timestamp: new Date().toISOString(),
                    quality: 0.9,
                };
            }));

            console.log('Sending registration data:', {
                name: formData.name,
                phone: formData.phone,
                samplesCount: samplesForBackend.length
            });

            // Complete registration with all data
            const response = await completeRegistration({
                name: formData.name,
                phone: formData.phone,
                password: formData.password,
                voiceFeatures,
                samples: samplesForBackend,
            }).unwrap();

            dispatch(showToast({
                type: 'success',
                message: 'Registration and voice enrollment completed successfully!',
            }));

            // Store token and navigate to mode selection
            localStorage.setItem('token', response.token);
            navigate('/mode-selection');

        } catch (error: any) {
            console.error('Enrollment error:', error);

            // More specific error messages
            if (error.data?.message) {
                dispatch(showToast({
                    type: 'error',
                    message: error.data.message,
                }));
            } else if (error.status === 400) {
                dispatch(showToast({
                    type: 'error',
                    message: 'Invalid data. Please check your information.',
                }));
            } else if (error.status === 409) {
                dispatch(showToast({
                    type: 'error',
                    message: 'Phone number already registered. Please login instead.',
                }));
            } else {
                dispatch(showToast({
                    type: 'error',
                    message: 'Failed to complete registration. Please try again.',
                }));
            }
        }
    };

    const renderVoiceEnrollment = () => (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-semibold text-gray-200 mb-2">Voice Enrollment</h2>
                <p className="text-gray-400">
                    Please record 3 voice samples to create your unique voice print
                </p>
            </div>

            {/* Voice Level Indicator */}
            {isRecording && (
                <div className="bg-[#1e1e1e] p-4 rounded-lg border border-[#2d2d2d]">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Voice Level</span>
                        <span className="text-sm text-[#6b2dff]">
                            {Math.round(audioLevel * 100)}%
                        </span>
                    </div>
                    <div className="w-full h-2 bg-[#2d2d2d] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-[#6b2dff] to-[#8b5cf6] transition-all duration-100"
                            style={{ width: `${audioLevel * 100}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Sample Cards */}
            <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((num) => {
                    const isRecorded = voiceSamples.length >= num;
                    const isCurrentlyRecording = recordingStep === num - 1 && isRecording;

                    return (
                        <Card
                            key={num}
                            variant={isRecorded ? 'purple' : 'glass'}
                            className={`h-32 flex items-center justify-center transition-all ${isCurrentlyRecording ? 'animate-pulse' : ''
                                }`}
                        >
                            {isRecorded ? (
                                <div className="text-center">
                                    <CheckCircleIcon className="w-10 h-10 text-[#6b2dff] mx-auto" />
                                    <span className="text-xs text-[#6b2dff] mt-2 block">Sample {num}</span>
                                    <span className="text-xs text-gray-500">
                                        {(voiceSamples[num - 1]?.byteLength / 1024).toFixed(1)} KB
                                    </span>
                                </div>
                            ) : isCurrentlyRecording ? (
                                <div className="text-center w-full px-2">
                                    <VoiceVisualizer isListening={true} className="mb-2" />
                                    <span className="text-xs text-[#6b2dff]">Recording...</span>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <MicrophoneIcon className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                                    <span className="text-xs text-gray-500">Sample {num}</span>
                                </div>
                            )}
                        </Card>
                    );
                })}
            </div>

            {/* Recording Button */}
            {voiceSamples.length < 3 && (
                <Button
                    onClick={recordVoiceSample}
                    variant="primary"
                    size="lg"
                    isLoading={isRecording}
                    leftIcon={<MicrophoneIcon className="w-5 h-5" />}
                    className="w-full"
                    disabled={!formData}
                >
                    {isRecording
                        ? `Recording Sample ${recordingStep + 1}/3...`
                        : `Record Sample ${voiceSamples.length + 1}/3`}
                </Button>
            )}

            {/* Complete Enrollment Button */}
            {voiceSamples.length === 3 && (
                <Button
                    onClick={enrollVoicePrint}
                    variant="primary"
                    size="lg"
                    isLoading={registerLoading}
                    className="w-full"
                >
                    {registerLoading ? 'Creating Account...' : 'Complete Registration'}
                </Button>
            )}

            {/* Back to details button */}
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep('details')}
                className="w-full"
            >
                ← Back to Details
            </Button>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card variant="glass" className="w-full max-w-2xl p-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-[#6b2dff] to-[#8b5cf6] bg-clip-text text-transparent">
                        Join ANVI
                    </h1>
                    <p className="text-gray-400 mt-2">Create your neural voice identity</p>
                </div>

                {step === 'details' ? (
                    <form onSubmit={handleSubmit(onDetailsSubmit)} className="space-y-4">
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="Enter your full name"
                            leftIcon={<UserIcon className="w-5 h-5" />}
                            error={errors.name?.message}
                            {...register('name')}
                        />

                        <Input
                            label="Phone Number"
                            type="tel"
                            placeholder="Enter your phone number"
                            leftIcon={<PhoneIcon className="w-5 h-5" />}
                            error={errors.phone?.message}
                            {...register('phone')}
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Create a password"
                            leftIcon={<LockClosedIcon className="w-5 h-5" />}
                            error={errors.password?.message}
                            {...register('password')}
                        />

                        <Input
                            label="Confirm Password"
                            type="password"
                            placeholder="Confirm your password"
                            leftIcon={<LockClosedIcon className="w-5 h-5" />}
                            error={errors.confirmPassword?.message}
                            {...register('confirmPassword')}
                        />

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            className="w-full"
                        >
                            Continue to Voice Enrollment
                        </Button>
                    </form>
                ) : (
                    renderVoiceEnrollment()
                )}

                <div className="mt-6 text-center">
                    <Link
                        to="/login"
                        className="text-[#6b2dff] hover:text-[#8b5cf6] transition-colors text-sm"
                    >
                        Already have an account? Login
                    </Link>
                </div>
            </Card>
        </div>
    );
};

export default RegisterPage;