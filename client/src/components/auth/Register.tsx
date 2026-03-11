import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { MicrophoneIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useRegisterMutation, useEnrollVoiceMutation } from '../../services/authApi';
import { useVoiceBiometrics } from '../../hooks/useVoiceBiometrics';

interface RegisterForm {
    name: string;
    phone: string;
    password: string;
    confirmPassword: string;
}

const Register: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<'details' | 'voice'>('details');
    const [formData, setFormData] = useState<RegisterForm | null>(null);

    const { register: registerForm, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();
    const [register, { isLoading: registerLoading }] = useRegisterMutation();
    const [enrollVoice, { isLoading: enrollLoading }] = useEnrollVoiceMutation();

    const { startRecording, stopRecording, isRecording, extractVoiceFeatures } = useVoiceBiometrics();
    const [voiceSamples, setVoiceSamples] = useState<ArrayBuffer[]>([]);
    const [recordingProgress, setRecordingProgress] = useState(0);

    const password = watch('password');

    const onDetailsSubmit = async (data: RegisterForm) => {
        try {
            // First register the user
            const response = await register({
                name: data.name,
                phone: data.phone,
                password: data.password,
            }).unwrap();

            setFormData(data);
            setStep('voice');
            toast.success('Account created! Now enroll your voice.');
        } catch (error) {
            toast.error('Registration failed. Please try again.');
        }
    };

    const recordVoiceSample = async () => {
        try {
            const mediaRecorder = await startRecording();

            // Record for 3 seconds
            setTimeout(async () => {
                const audioBuffer = await stopRecording(mediaRecorder);
                setVoiceSamples(prev => [...prev, audioBuffer]);
                setRecordingProgress(prev => prev + 1);

                if (voiceSamples.length + 1 >= 3) {
                    await enrollVoicePrint();
                }
            }, 3000);
        } catch (error) {
            toast.error('Failed to record voice sample');
        }
    };

    const enrollVoicePrint = async () => {
        if (!formData || voiceSamples.length < 3) return;

        try {
            // Extract voice features from samples
            const voiceFeatures = await extractVoiceFeatures(voiceSamples[0]);

            await enrollVoice({
                phone: formData.phone,
                name: formData.name,
                voiceFeatures,
                samples: voiceSamples.map(buffer => ({
                    audioBuffer: buffer,
                    timestamp: new Date(),
                    quality: 0.9,
                })),
            }).unwrap();

            toast.success('Voice enrolled successfully!');
            navigate('/login');
        } catch (error) {
            toast.error('Voice enrollment failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass-card rounded-2xl p-8 w-full max-w-2xl">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-anvi-accent to-blue-500 bg-clip-text text-transparent">
                        Join ANVI
                    </h1>
                    <p className="text-gray-400 mt-2">Create your neural voice identity</p>
                </div>

                {step === 'details' ? (
                    <form onSubmit={handleSubmit(onDetailsSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    {...registerForm('name', { required: 'Name is required' })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                                />
                                {errors.name && (
                                    <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
                                )}
                            </div>

                            <div className="col-span-2">
                                <input
                                    type="tel"
                                    placeholder="Phone Number"
                                    {...registerForm('phone', {
                                        required: 'Phone number is required',
                                        pattern: {
                                            value: /^[0-9]{10}$/,
                                            message: 'Please enter a valid 10-digit phone number'
                                        }
                                    })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                                />
                                {errors.phone && (
                                    <p className="text-red-400 text-sm mt-1">{errors.phone.message}</p>
                                )}
                            </div>

                            <div>
                                <input
                                    type="password"
                                    placeholder="Password"
                                    {...registerForm('password', {
                                        required: 'Password is required',
                                        minLength: {
                                            value: 6,
                                            message: 'Password must be at least 6 characters'
                                        }
                                    })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                                />
                                {errors.password && (
                                    <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
                                )}
                            </div>

                            <div>
                                <input
                                    type="password"
                                    placeholder="Confirm Password"
                                    {...registerForm('confirmPassword', {
                                        required: 'Please confirm your password',
                                        validate: value => value === password || 'Passwords do not match'
                                    })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-anvi-accent transition-colors"
                                />
                                {errors.confirmPassword && (
                                    <p className="text-red-400 text-sm mt-1">{errors.confirmPassword.message}</p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={registerLoading}
                            className="w-full py-3 bg-anvi-accent text-anvi-dark rounded-lg font-semibold hover:bg-opacity-80 transition-all disabled:opacity-50"
                        >
                            {registerLoading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>
                ) : (
                    <div className="space-y-6">
                        <div className="text-center">
                            <h2 className="text-2xl font-semibold mb-2">Voice Enrollment</h2>
                            <p className="text-gray-400">
                                Please record 3 voice samples to create your unique voice print
                            </p>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {[1, 2, 3].map((num) => (
                                <div
                                    key={num}
                                    className={`h-24 rounded-lg border-2 flex items-center justify-center transition-all ${voiceSamples.length >= num
                                            ? 'border-green-500 bg-green-500/10'
                                            : recordingProgress === num - 1 && isRecording
                                                ? 'border-anvi-accent animate-pulse'
                                                : 'border-white/10'
                                        }`}
                                >
                                    {voiceSamples.length >= num ? (
                                        <span className="text-green-500">✓ Sample {num}</span>
                                    ) : recordingProgress === num - 1 && isRecording ? (
                                        <div className="text-center">
                                            <ArrowPathIcon className="w-6 h-6 animate-spin mx-auto" />
                                            <span className="text-xs mt-1">Recording...</span>
                                        </div>
                                    ) : (
                                        <MicrophoneIcon className="w-8 h-8 text-gray-500" />
                                    )}
                                </div>
                            ))}
                        </div>

                        {voiceSamples.length < 3 && (
                            <button
                                onClick={recordVoiceSample}
                                disabled={isRecording || enrollLoading}
                                className="w-full py-4 bg-anvi-accent text-anvi-dark rounded-lg font-semibold hover:bg-opacity-80 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <MicrophoneIcon className="w-5 h-5" />
                                {isRecording
                                    ? 'Recording... Speak now'
                                    : `Record Sample ${voiceSamples.length + 1}/3`}
                            </button>
                        )}

                        {voiceSamples.length === 3 && (
                            <button
                                onClick={enrollVoicePrint}
                                disabled={enrollLoading}
                                className="w-full py-4 bg-green-500 text-white rounded-lg font-semibold hover:bg-opacity-80 transition-all disabled:opacity-50"
                            >
                                {enrollLoading ? 'Enrolling...' : 'Complete Enrollment'}
                            </button>
                        )}
                    </div>
                )}

                <div className="mt-6 text-center">
                    <Link
                        to="/login"
                        className="text-anvi-accent hover:underline text-sm"
                    >
                        Already have an account? Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;