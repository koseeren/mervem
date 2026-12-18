import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Lock, X } from 'lucide-react';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';
import { soundEngine } from '../../audio/soundEngine';

interface RiddleOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSolved: () => void;
}

export const RiddleOverlay: React.FC<RiddleOverlayProps> = ({
  isOpen,
  onClose,
  onSolved,
}) => {
  const [value, setValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setValue('');
      setErrorMsg(null);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 180);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = value.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
    const accepted = BOUQUET_CONFIG.riddle.acceptedAnswers.map((a) =>
      a.trim().toLocaleLowerCase('tr-TR')
    );

    if (accepted.includes(normalized)) {
      setErrorMsg(null);
      onSolved();
    } else {
      soundEngine.unlock();
      soundEngine.playLockShake();
      setErrorMsg(BOUQUET_CONFIG.riddle.wrongHint);
      setShakeCount((c) => c + 1);
      inputRef.current?.focus();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="riddle-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={BOUQUET_CONFIG.riddle.question}
        >
          <motion.div
            key={shakeCount}
            className="riddle-card"
            initial={
              shakeCount === 0
                ? { opacity: 0, y: 26, scale: 0.94 }
                : { x: 0, opacity: 1, scale: 1 }
            }
            animate={
              shakeCount === 0
                ? { opacity: 1, y: 0, scale: 1 }
                : { x: [0, -10, 10, -7, 7, -3, 0], opacity: 1, scale: 1 }
            }
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={
              shakeCount === 0
                ? { type: 'spring', stiffness: 280, damping: 24 }
                : { duration: 0.44, ease: 'easeInOut' }
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="riddle-close-btn"
              onClick={onClose}
              aria-label="Kapat"
            >
              <X size={16} />
            </button>

            <div className="riddle-inner-border">
              <div className="riddle-lock-badge" aria-hidden="true">
                <Lock size={22} strokeWidth={1.7} />
              </div>

              <p className="riddle-eyebrow">{BOUQUET_CONFIG.riddle.eyebrow}</p>
              <h2 className="riddle-question">{BOUQUET_CONFIG.riddle.question}</h2>

              <form onSubmit={handleSubmit} className="riddle-form" noValidate>
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  className="riddle-input"
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={BOUQUET_CONFIG.riddle.placeholder}
                  aria-label={BOUQUET_CONFIG.riddle.question}
                />

                <AnimatePresence mode="wait">
                  {errorMsg && (
                    <motion.p
                      key="riddle-err"
                      className="riddle-error"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                    >
                      {errorMsg}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button type="submit" className="riddle-submit-btn">
                  <KeyRound size={16} aria-hidden="true" />
                  <span>{BOUQUET_CONFIG.riddle.submitLabel}</span>
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
