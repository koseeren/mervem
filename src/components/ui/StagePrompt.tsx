import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';
import type { BouquetStage } from '../../types/bouquet';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';

interface StagePromptProps {
  stage: BouquetStage;
  hasReadNote: boolean;
  onRequestUnlock: () => void;
  onUntieRibbon: () => void;
  onUnwrapPaper: () => void;
}

export const StagePrompt: React.FC<StagePromptProps> = ({
  stage,
  hasReadNote,
  onRequestUnlock,
  onUntieRibbon,
  onUnwrapPaper,
}) => {
  const isLockedStage = stage === 'IN_BOX' || stage === 'UNLOCKING_LOCK';
  const showActionPill =
    stage === 'IN_BOX' || stage === 'WRAPPED' || stage === 'RIBBON_UNTIED';
  const showInspectHint = stage === 'BLOOMED_INSPECT';

  const headerSubtitle = isLockedStage
    ? BOUQUET_CONFIG.riddle.mysterySubtitle
    : BOUQUET_CONFIG.prompts.introSubtitle;

  const handleAction = () => {
    if (stage === 'IN_BOX') onRequestUnlock();
    else if (stage === 'WRAPPED') onUntieRibbon();
    else if (stage === 'RIBBON_UNTIED') onUnwrapPaper();
  };

  const label =
    stage === 'IN_BOX'
      ? BOUQUET_CONFIG.prompts.openBox
      : stage === 'WRAPPED'
      ? BOUQUET_CONFIG.prompts.untieRibbon
      : BOUQUET_CONFIG.prompts.unwrapPaper;

  return (
    <>
      <header className="editorial-header">
        <span className="editorial-date">{BOUQUET_CONFIG.dateLabel}</span>
        <AnimatePresence mode="wait">
          <motion.h1
            key={isLockedStage ? 'mystery' : 'reveal'}
            className="editorial-title"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.45 }}
          >
            {headerSubtitle}
          </motion.h1>
        </AnimatePresence>
      </header>

      <AnimatePresence mode="wait">
        {showActionPill && (
          <motion.div
            key={stage}
            className="stage-prompt-wrap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="stage-prompt-btn"
              onClick={handleAction}
            >
              {stage === 'IN_BOX' ? (
                <Lock size={15} aria-hidden="true" style={{ color: '#F5D0A4' }} />
              ) : stage === 'WRAPPED' ? (
                <span className="prompt-dot" aria-hidden="true" />
              ) : (
                <Sparkles size={16} aria-hidden="true" style={{ color: 'var(--peony-deep)' }} />
              )}
              <span>{label}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="inspect-hint-wrap">
        <AnimatePresence>
          {showInspectHint && (
            <motion.div
              key={hasReadNote ? 'inspect' : 'note'}
              className="inspect-hint-pill"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.9, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.4 }}
            >
              {hasReadNote
                ? BOUQUET_CONFIG.prompts.inspectHint
                : BOUQUET_CONFIG.prompts.openNote}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
