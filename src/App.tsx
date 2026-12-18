import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { BouquetStage } from './types/bouquet';
import { BOUQUET_CONFIG } from './config/bouquetConfig';
import { soundEngine } from './audio/soundEngine';
import { BouquetScene } from './scene/BouquetScene';
import { StagePrompt } from './components/ui/StagePrompt';
import { KeepsakeDock } from './components/ui/KeepsakeDock';
import { NoteOverlay } from './components/ui/NoteOverlay';
import { RiddleOverlay } from './components/ui/RiddleOverlay';
import { WhisperToast } from './components/ui/WhisperToast';

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28 }}>
            {BOUQUET_CONFIG.riddle.mysterySubtitle}
          </h2>
          <p style={{ opacity: 0.78, maxWidth: 360 }}>
            Cihazında 3D görüntüleyici başlatılırken küçük bir sorun oluştu. Sayfayı yenileyerek tekrar deneyebilirsin.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App(): React.ReactElement {
  const [stage, setStage] = useState<BouquetStage>('IN_BOX');
  const [isRiddleOpen, setIsRiddleOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasReadNote, setHasReadNote] = useState(false);
  const [activeWhisper, setActiveWhisper] = useState<string | null>(null);
  const [toastKey, setToastKey] = useState(0);

  const whisperIndexRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const captureFnRef = useRef<(() => string | null) | null>(null);

  const showToast = useCallback((text: string, durationMs = 3000) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastKey((k) => k + 1);
    setActiveWhisper(text);
    toastTimerRef.current = window.setTimeout(() => {
      setActiveWhisper(null);
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleRequestUnlock = useCallback(() => {
    if (stage !== 'IN_BOX') return;
    soundEngine.unlock();
    soundEngine.playLockClick();
    setIsRiddleOpen(true);
  }, [stage]);

  const handleCloseRiddle = useCallback(() => {
    setIsRiddleOpen(false);
  }, []);

  const handleRiddleSolved = useCallback(() => {
    setIsRiddleOpen(false);
    soundEngine.unlock();
    soundEngine.playLockUnlock();
    setStage('UNLOCKING_LOCK');
  }, []);

  const handleLockUnlocked = useCallback(() => {
    setStage((current) => {
      if (current !== 'UNLOCKING_LOCK') return current;
      soundEngine.unlock();
      soundEngine.playBoxOpen();
      return 'OPENING_BOX';
    });
  }, []);

  const handleBoxOpened = useCallback(() => {
    setStage((current) => (current === 'OPENING_BOX' ? 'WRAPPED' : current));
  }, []);

  const handleUntieRibbon = useCallback(() => {
    setStage((current) => {
      if (current !== 'WRAPPED') return current;
      soundEngine.unlock();
      soundEngine.playRibbonUntie();
      return 'UNTYING_RIBBON';
    });
  }, []);

  const handleRibbonUntied = useCallback(() => {
    setStage((current) => (current === 'UNTYING_RIBBON' ? 'RIBBON_UNTIED' : current));
  }, []);

  const handleUnwrapPaper = useCallback(() => {
    setStage((current) => {
      if (current !== 'RIBBON_UNTIED') return current;
      soundEngine.unlock();
      soundEngine.playPaperUnwrap();
      return 'UNWRAPPING_PAPER';
    });
  }, []);

  const handleUnwrapComplete = useCallback(() => {
    setStage((current) => (current === 'UNWRAPPING_PAPER' ? 'BLOOMED_INSPECT' : current));
  }, []);

  const handleOpenNote = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playNoteOpen();
    setHasReadNote(true);
    setStage('READING_NOTE');
  }, []);

  const handleCloseNote = useCallback(() => {
    setStage('BLOOMED_INSPECT');
  }, []);

  const handlePeonyTap = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playPetalTap();
    const list = BOUQUET_CONFIG.petalWhispers;
    const whisper = list[whisperIndexRef.current % list.length];
    whisperIndexRef.current += 1;
    showToast(whisper, 3000);
  }, [showToast]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleRepack = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playRepack();
    setActiveWhisper(null);
    setIsRiddleOpen(false);
    setStage('IN_BOX');
  }, []);

  const handleRegisterCapture = useCallback((fn: () => string | null) => {
    captureFnRef.current = fn;
  }, []);

  const handleCapture = useCallback(() => {
    const fn = captureFnRef.current;
    if (!fn) return;
    const dataUrl = fn();
    if (!dataUrl) return;

    const link = document.createElement('a');
    const safeName = BOUQUET_CONFIG.recipientName.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi, '-');
    link.download = `${safeName}-sakayik-buketi.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Anı kaydedildi', 2200);
  }, [showToast]);

  return (
    <main className="app-shell">
      <SceneErrorBoundary>
        <BouquetScene
          stage={stage}
          onRequestUnlock={handleRequestUnlock}
          onLockUnlocked={handleLockUnlocked}
          onBoxOpened={handleBoxOpened}
          onUntieRibbon={handleUntieRibbon}
          onRibbonUntied={handleRibbonUntied}
          onUnwrapPaper={handleUnwrapPaper}
          onUnwrapComplete={handleUnwrapComplete}
          onOpenNote={handleOpenNote}
          onPeonyTap={handlePeonyTap}
          onRegisterCapture={handleRegisterCapture}
        />
      </SceneErrorBoundary>

      <StagePrompt
        stage={stage}
        hasReadNote={hasReadNote}
        onRequestUnlock={handleRequestUnlock}
        onUntieRibbon={handleUntieRibbon}
        onUnwrapPaper={handleUnwrapPaper}
      />

      <WhisperToast message={activeWhisper} toastKey={toastKey} />

      <KeepsakeDock
        visible={stage === 'BLOOMED_INSPECT'}
        isMuted={isMuted}
        hasReadNote={hasReadNote}
        onOpenNote={handleOpenNote}
        onRepack={handleRepack}
        onToggleMute={handleToggleMute}
        onCapture={handleCapture}
      />

      <RiddleOverlay
        isOpen={isRiddleOpen}
        onClose={handleCloseRiddle}
        onSolved={handleRiddleSolved}
      />

      <NoteOverlay isOpen={stage === 'READING_NOTE'} onClose={handleCloseNote} />
    </main>
  );
}

export default App;
