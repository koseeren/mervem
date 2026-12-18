export type BouquetStage =
  | 'IN_BOX'
  | 'UNLOCKING_LOCK'
  | 'OPENING_BOX'
  | 'WRAPPED'
  | 'UNTYING_RIBBON'
  | 'RIBBON_UNTIED'
  | 'UNWRAPPING_PAPER'
  | 'BLOOMED_INSPECT'
  | 'READING_NOTE';

export type LightingMood = 'morning' | 'romantic';

export interface BouquetPalette {
  peonyDeepRose: string;
  peonyMidPink: string;
  peonySoftBlush: string;
  peonyCreamCore: string;
  sprayRoseCream: string;
  sprayRoseCore: string;
  alstroemeriaWhite: string;
  eucalyptusSage: string;
  eucalyptusLight: string;
  wrapOuterDustyRose: string;
  wrapInnerIvory: string;
  satinRibbonBlush: string;
  waxSealRoseGold: string;
  paperCardCotton: string;
}

export interface BouquetConfig {
  recipientName: string;
  senderName: string;
  dateLabel: string;
  sealBadge: {
    topText: string;
    centerMonogram: string;
    bottomText: string;
  };
  prompts: {
    introSubtitle: string;
    openBox: string;
    untieRibbon: string;
    unwrapPaper: string;
    openNote: string;
    inspectHint: string;
  };
  riddle: {
    mysterySubtitle: string;
    eyebrow: string;
    question: string;
    answer: string;
    acceptedAnswers: string[];
    placeholder: string;
    submitLabel: string;
    wrongHint: string;
  };
  loveNote: {
    salutation: string;
    paragraphs: string[];
    closing: string;
    signature: string;
  };
  petalWhispers: string[];
  palette: BouquetPalette;
}
