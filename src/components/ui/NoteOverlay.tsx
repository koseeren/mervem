import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';

interface NoteOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NoteOverlay: React.FC<NoteOverlayProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="note-overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={BOUQUET_CONFIG.loveNote.salutation}
        >
          <motion.article
            className="note-card"
            initial={{ opacity: 0, y: 34, scale: 0.92, rotate: -1.2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 22, scale: 0.94, rotate: 0.8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="note-card-inner-border">
              {/* Rose-gold balmumu mühür amblemi */}
              <div className="note-wax-seal" aria-hidden="true">
                {BOUQUET_CONFIG.sealBadge.centerMonogram}
              </div>

              <p className="note-date">{BOUQUET_CONFIG.dateLabel}</p>
              <h2 className="note-salutation">{BOUQUET_CONFIG.loveNote.salutation}</h2>

              <div className="note-body">
                {BOUQUET_CONFIG.loveNote.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="note-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="note-closing-block">
                <p className="note-closing">{BOUQUET_CONFIG.loveNote.closing}</p>
                <p className="note-signature">{BOUQUET_CONFIG.loveNote.signature}</p>
              </div>
            </div>

            <div className="note-actions">
              <button type="button" className="note-close-btn" onClick={onClose}>
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Bukete Dön</span>
              </button>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
