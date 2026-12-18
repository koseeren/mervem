import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Mail, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface KeepsakeDockProps {
  visible: boolean;
  isMuted: boolean;
  hasReadNote: boolean;
  onOpenNote: () => void;
  onRepack: () => void;
  onToggleMute: () => void;
  onCapture: () => void;
}

export const KeepsakeDock: React.FC<KeepsakeDockProps> = ({
  visible,
  isMuted,
  hasReadNote,
  onOpenNote,
  onRepack,
  onToggleMute,
  onCapture,
}) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="keepsake-dock-wrap"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        >
          <nav className="keepsake-dock" aria-label="Buket kontrolleri">
            <button
              type="button"
              className="dock-btn dock-btn-primary"
              onClick={onOpenNote}
              title="Notu Oku"
            >
              <Mail size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>Notu Oku</span>
              {!hasReadNote && <span className="dock-unread-dot" aria-hidden="true" />}
            </button>

            <span className="dock-divider" aria-hidden="true" />

            <button
              type="button"
              className="dock-btn"
              onClick={onRepack}
              title="Tekrar Paketle"
            >
              <RotateCcw size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>Paketle</span>
            </button>

            <button
              type="button"
              className="dock-btn"
              onClick={onToggleMute}
              title={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
            >
              {isMuted ? (
                <VolumeX size={17} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Volume2 size={17} strokeWidth={1.8} aria-hidden="true" />
              )}
              <span>{isMuted ? 'Sessiz' : 'Ses'}</span>
            </button>

            <button
              type="button"
              className="dock-btn"
              onClick={onCapture}
              title="Anı Kaydet (PNG)"
            >
              <Camera size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>Kaydet</span>
            </button>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
