import { useState, useRef, useCallback } from 'react';

export interface RecorderState {
    isRecording: boolean;
    isPaused: boolean;
    recordingTime: number;
    mediaBlobUrl: string | null;
}

export function useRecorder() {
    const [state, setState] = useState<RecorderState>({
        isRecording: false,
        isPaused: false,
        recordingTime: 0,
        mediaBlobUrl: null,
    });

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const streamRef = useRef<MediaStream | null>(null);
    const timerIntervalRef = useRef<number | null>(null);

    const startRecording = useCallback(async (screenStream: MediaStream, audioStream: MediaStream) => {
        // Combine screen video with mic audio
        const tracks = [
            ...screenStream.getVideoTracks(),
            ...audioStream.getAudioTracks(),
        ];
        const combinedStream = new MediaStream(tracks);
        streamRef.current = combinedStream;

        try {
            const mediaRecorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm; codecs=vp9' });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                setState((prev) => ({ ...prev, isRecording: false, isPaused: false, mediaBlobUrl: url }));
                if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            };

            mediaRecorder.start(1000); // Collect bits every second
            setState((prev) => ({ ...prev, isRecording: true, isPaused: false, recordingTime: 0, mediaBlobUrl: null }));

            timerIntervalRef.current = window.setInterval(() => {
                setState((prev) => ({ ...prev, recordingTime: prev.recordingTime + 1 }));
            }, 1000);

        } catch (error) {
            console.error('Error starting recorder:', error);
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && state.isRecording) {
            mediaRecorderRef.current.stop();
            streamRef.current?.getTracks().forEach(track => track.stop()); // Stop all tracks
        }
    }, [state.isRecording]);

    const pauseRecording = useCallback(() => {
        if (mediaRecorderRef.current && state.isRecording && !state.isPaused) {
            mediaRecorderRef.current.pause();
            setState((prev) => ({ ...prev, isPaused: true }));
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        }
    }, [state.isRecording, state.isPaused]);

    const resumeRecording = useCallback(() => {
        if (mediaRecorderRef.current && state.isRecording && state.isPaused) {
            mediaRecorderRef.current.resume();
            setState((prev) => ({ ...prev, isPaused: false }));
            timerIntervalRef.current = window.setInterval(() => {
                setState((prev) => ({ ...prev, recordingTime: prev.recordingTime + 1 }));
            }, 1000);
        }
    }, [state.isRecording, state.isPaused]);

    return {
        ...state,
        startRecording,
        stopRecording,
        pauseRecording,
        resumeRecording,
    };
}
