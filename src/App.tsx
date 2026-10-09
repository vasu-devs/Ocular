import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useRecorder } from './hooks/useRecorder';
import { CameraBubble } from './components/CameraBubble';
import { ControlBar } from './components/ControlBar';
import { PreviewModal } from './components/PreviewModal';
import { Monitor, Video, Mic } from 'lucide-react';

function App() {
    const {
        isRecording,
        isPaused,
        recordingTime,
        mediaBlobUrl,
        startRecording,
        stopRecording,
        pauseRecording,
        resumeRecording,
    } = useRecorder();

    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [permissionError, setPermissionError] = useState<string | null>(null);
    const [pipWindow, setPipWindow] = useState<Window | null>(null);

    // Helper to copy styles to PiP window
    const copyStyles = (targetDoc: Document) => {
        [...document.styleSheets].forEach((styleSheet) => {
            try {
                const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
                const style = document.createElement('style');
                style.textContent = cssRules;
                targetDoc.head.appendChild(style);
            } catch (e) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.type = styleSheet.type;
                link.media = styleSheet.media.mediaText;
                link.href = styleSheet.href || '';
                targetDoc.head.appendChild(link);
            }
        });
        targetDoc.body.className = document.body.className;
        targetDoc.body.style.background = 'transparent';
    };

    const handleStart = async () => {
        try {
            // 1. Get Camera & Mic Stream
            const userMedia = await navigator.mediaDevices.getUserMedia({
                video: { width: 400, height: 400, facingMode: 'user' },
                audio: true,
            });
            setCameraStream(userMedia);

            // 2. Get Screen Stream
            const screenMedia = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true
            });

            screenMedia.getVideoTracks()[0].onended = () => {
                handleStop();
            };

            // 3. Start Recording
            startRecording(screenMedia, userMedia);

            // 4. Open PiP Window
            if ('documentPictureInPicture' in window) {
                try {
                    // @ts-ignore
                    const win = await window.documentPictureInPicture.requestWindow({
                        width: 300,
                        height: 600,
                    });

                    copyStyles(win.document);

                    win.addEventListener('pagehide', () => {
                        setPipWindow(null);
                    });

                    setPipWindow(win);
                } catch (pipErr) {
                    console.error("PiP failed:", pipErr);
                }
            }

        } catch (err: any) {
            console.error("Error accessing media devices:", err);
            setPermissionError(err.message || 'Failed to access camera/microphone or screen.');
        }
    };

    const handleStop = () => {
        stopRecording();
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        if (pipWindow) {
            pipWindow.close();
            setPipWindow(null);
        }
    };

    const handleDownload = () => {
        if (mediaBlobUrl) {
            const a = document.createElement('a');
            a.href = mediaBlobUrl;
            a.download = `recording-${new Date().toISOString()}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    const renderActiveControls = (inPiP: boolean) => (
        <div className={`flex flex-col items-center justify-center gap-4 ${inPiP ? 'h-full w-full' : ''}`}>
            <CameraBubble cameraStream={cameraStream} inPiP={inPiP} />
            <ControlBar
                isRecording={isRecording}
                isPaused={isPaused}
                recordingTime={recordingTime}
                onStart={handleStart}
                onStop={handleStop}
                onPause={pauseRecording}
                onResume={resumeRecording}
                inPiP={inPiP}
            />
        </div>
    );

    return (
        <div className="w-full h-full min-h-screen bg-[#0f0f11] text-white flex flex-col items-center justify-center p-4">

            {/* Idle State UI */}
            {!isRecording && !mediaBlobUrl && (
                <div className="max-w-md w-full text-center space-y-8 animate-fade-in">
                    <div className="space-y-2">
                        <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
                            Ocular
                        </h1>
                        <p className="text-gray-400 text-lg">
                            Studio-quality screen recording, right in your browser.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-500">
                        <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/5">
                            <Monitor className="text-purple-400" size={24} />
                            <span>Screen</span>
                        </div>
                        <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/5">
                            <Video className="text-blue-400" size={24} />
                            <span>Camera</span>
                        </div>
                        <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/5">
                            <Mic className="text-pink-400" size={24} />
                            <span>Microphone</span>
                        </div>
                    </div>

                    <button
                        onClick={handleStart}
                        className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full hover:from-purple-500 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-600 shadow-lg shadow-purple-900/20"
                    >
                        <span className="mr-2 text-lg">Start Recording</span>
                        <div className="absolute inset-0 rounded-full ring-2 ring-white/20 group-hover:ring-white/40 transition-all" />
                    </button>

                    {permissionError && (
                        <p className="text-red-400 text-sm bg-red-900/20 p-3 rounded-lg border border-red-500/20">
                            {permissionError}
                        </p>
                    )}
                </div>
            )}

            {/* Active Recording State: Render either to Portal (PiP) or Main Window (Fallback) */}
            {isRecording && (
                pipWindow
                    ? createPortal(renderActiveControls(true), pipWindow.document.body)
                    : renderActiveControls(false)
            )}

            {/* Show setup preview only if not recording yet */}
            {!isRecording && !mediaBlobUrl && cameraStream && (
                <div className="fixed bottom-20 right-20 pointer-events-none opacity-50">
                    <CameraBubble cameraStream={cameraStream} />
                </div>
            )}

            {/* Preview Modal */}
            {mediaBlobUrl && (
                <PreviewModal
                    mediaUrl={mediaBlobUrl}
                    onClose={() => window.location.reload()}
                    onDownload={handleDownload}
                />
            )}
        </div>
    );
}

export default App;
