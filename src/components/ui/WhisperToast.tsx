import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface WhisperToastProps {
  message: string | null;
  toastKey: number;
}

export const WhisperToast: React.FC<WhisperToastProps> = ({ message, toastKey }) => {
  return (
    <div className="whisper-toast-container" aria-live="polite">
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={toastKey}
            className="whisper-toast"
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <Heart size={15} className="whisper-toast-icon" fill="currentColor" aria-hidden="true" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
