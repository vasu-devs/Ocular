import React from 'react';
import { Play, Pause, Square } from 'lucide-react';
import { motion } from 'framer-motion';

interface ControlBarProps {
    isRecording: boolean;
    isPaused: boolean;
    recordingTime: number;
    onStart: () => void;
    onStop: () => void;
    onPause: () => void;
    onResume: () => void;
    inPiP?: boolean;
}

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const ControlBar: React.FC<ControlBarProps> = ({
    isRecording,
    isPaused,
    recordingTime,
    onStart,
    onStop,
    onPause,
    onResume,
    inPiP = false,
}) => {
    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`${inPiP ? 'static mb-4' : 'fixed bottom-8 left-1/2 -translate-x-1/2'} flex items-center gap-4 px-6 py-3 bg-black/80 backdrop-blur-md rounded-full border border-white/10 shadow-2xl z-50`}
        >
            <div className="flex items-center gap-3 border-r border-white/10 pr-4 mr-1">
                <div className={`w-3 h-3 rounded-full ${isRecording && !isPaused ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
                <span className="font-mono text-sm font-medium tabular-nums min-w-[3rem]">
                    {formatTime(recordingTime)}
                </span>
            </div>

            {!isRecording ? (
                <button
                    onClick={onStart}
                    className="p-3 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg transition-all"
                    title="Start Recording"
                >
                    <div className="w-4 h-4 rounded-full border-2 border-white" />
                </button>
            ) : (
                <>
                    {isPaused ? (
                        <button
                            onClick={onResume}
                            className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
                            title="Resume"
                        >
                            <Play size={20} fill="currentColor" />
                        </button>
                    ) : (
                        <button
                            onClick={onPause}
                            className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
                            title="Pause"
                        >
                            <Pause size={20} fill="currentColor" />
                        </button>
                    )}

                    <button
                        onClick={onStop}
                        className="p-3 rounded-full bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/50 transition-all"
                        title="Stop Recording"
                    >
                        <Square size={18} fill="currentColor" />
                    </button>
                </>
            )}
        </motion.div>
    );
};
