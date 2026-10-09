import React from 'react';
import { Download, X, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

interface PreviewModalProps {
    mediaUrl: string;
    onClose: () => void;
    onDownload: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ mediaUrl, onClose, onDownload }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-8"
        >
            <div className="relative w-full max-w-4xl bg-[#1c1c1e] rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                    <h2 className="text-lg font-medium text-white">Recording Preview</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Video Player */}
                <div className="aspect-video bg-black/50">
                    <video src={mediaUrl} controls className="w-full h-full" />
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/5 bg-[#1c1c1e]">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
                    >
                        Discard
                    </button>

                    <button
                        onClick={onDownload}
                        className="flex items-center gap-2 px-6 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-gray-200 transition-colors"
                    >
                        <Download size={16} />
                        Download Recording
                    </button>
                </div>
            </div>
        </motion.div>
    );
};
