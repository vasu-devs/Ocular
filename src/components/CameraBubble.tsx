import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface CameraBubbleProps {
    cameraStream: MediaStream | null;
    inPiP?: boolean;
}

export const CameraBubble: React.FC<CameraBubbleProps> = ({ cameraStream, inPiP = false }) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && cameraStream) {
            videoRef.current.srcObject = cameraStream;
        }
    }, [cameraStream]);

    if (!cameraStream) return null;

    return (
        <motion.div
            drag={!inPiP}
            dragMomentum={false}
            className={`${inPiP ? 'relative w-64 h-64' : 'fixed w-48 h-48'} z-50 rounded-full overflow-hidden border-4 border-white/20 shadow-2xl ${!inPiP ? 'cursor-move active:scale-105' : ''} transition-transform`}
            style={!inPiP ? { bottom: '20px', left: '20px' } : {}} // Initial position
        >
            <video
                ref={videoRef}
                autoPlay
                muted
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }} // Mirror effect
            />
            <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/10 pointer-events-none" />
        </motion.div>
    );
};
