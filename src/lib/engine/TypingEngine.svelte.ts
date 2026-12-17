import { playKeySound } from '../../utils/audio';

export function createTypingEngine(words: string[], targetKPM: number, wordCount: number = 5, difficulty: number = 1, fishDifficulty: number = 0, minAccuracy: number = 0, predefinedSequence?: string[]) {
  const safeWords = Array.isArray(words) && words.length > 0 ? words : ['error', 'missing', 'words'];
  const safePredefinedSequence = Array.isArray(predefinedSequence) ? predefinedSequence : undefined;

  let currentSequence: string[] = $state([]);
  let sequenceIndex: number = $state(0);
  let charIndex: number = $state(0);
  let typedChars: number = $state(0);
  let mistakes: number = $state(0);
  let startTime: number = $state(0);
  let endTime: number = $state(0);
  let isFinished: boolean = $state(false);
  let isFailed: boolean = $state(false);
  let timeLeft: number = $state(0);
  let timer: ReturnType<typeof setInterval> | null = null;
  let hasStarted: boolean = $state(false);
  let totalChars: number = $state(0);
  let kpmHistory: number[] = $state([]);
  let lastTypedChars: number = 0;

  const recordingInterval = difficulty >= 5 ? 500 : 1000;
  const kpmMultiplier = 60000 / recordingInterval;

  const timeMultiplier = 1 - (fishDifficulty * 0.02);
  const penaltyMultiplier = 1 + (fishDifficulty * 0.02);
  const basePenalty = 2;

  function startTimer() {
    if (timer) clearInterval(timer);
    lastTypedChars = typedChars;
    timer = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft -= (recordingInterval / 1000);
        // Record instantaneous KPM for this window
        const deltaChars = typedChars - lastTypedChars;
        const instantKPM = Math.round(deltaChars * kpmMultiplier);
        kpmHistory.push(instantKPM);
        lastTypedChars = typedChars;
      } else {
        if (timer) clearInterval(timer);
        isFinished = true;
        isFailed = true;
        endTime = Date.now();
      }
    }, recordingInterval);
  }

  function reset() {
    if (timer) clearInterval(timer);
    
    currentSequence = [];
    if (safePredefinedSequence && safePredefinedSequence.length > 0) {
      currentSequence = [...safePredefinedSequence];
    } else {
      for (let i = 0; i < wordCount; i++) {
        currentSequence.push(safeWords[Math.floor(Math.random() * safeWords.length)]);
      }
    }
    
    totalChars = currentSequence.join(' ').length;
    const timeLimitSeconds = Math.max(5, Math.round((totalChars / targetKPM) * 60 * timeMultiplier));
    
    sequenceIndex = 0;
    charIndex = 0;
    typedChars = 0;
    mistakes = 0;
    startTime = Date.now();
    endTime = 0;
    isFinished = false;
    isFailed = false;
    hasStarted = false;
    timeLeft = timeLimitSeconds;
    kpmHistory = [];
    lastTypedChars = 0;
  }

  reset();

  const engine = {
    get currentSequence() { return currentSequence; },
    get sequenceIndex() { return sequenceIndex; },
    get charIndex() { return charIndex; },
    get typedChars() { return typedChars; },
    get totalChars() { return totalChars; },
    get progress() { return totalChars > 0 ? typedChars / totalChars : 0; },
    get mistakes() { return mistakes; },
    get isFinished() { return isFinished; },
    get isFailed() { return isFailed; },
    get timeLeft() { return timeLeft; },
    get hasStarted() { return hasStarted; },
    get kpmHistory() { return kpmHistory; },
    get recordingInterval() { return recordingInterval; },
    get currentWord() { return currentSequence[sequenceIndex] || ''; },
    get nextChar() {
      if (sequenceIndex >= currentSequence.length) return '';
      const currentWord = currentSequence[sequenceIndex] || '';
      if (charIndex < currentWord.length) {
        return currentWord[charIndex];
      }
      // We are at the end of the current word, next char is separator space
      // unless it's the very last word.
      if (sequenceIndex < currentSequence.length - 1) {
        return ' ';
      }
      return '';
    },
    get kpm() {
      if (typedChars === 0) return 0;
      const end = endTime > 0 ? endTime : Date.now();
      const minutes = Math.max(0.01, (end - startTime) / 60000);
      return Math.round(typedChars / minutes) || 0;
    },
    get accuracy() {
      if (typedChars === 0 && mistakes === 0) return 100;
      return Math.round((typedChars / (typedChars + mistakes)) * 100);
    },
    get duration() {
      if (!hasStarted) return 0;
      const end = endTime > 0 ? endTime : Date.now();
      return (end - startTime) / 1000;
    },
    handleKeyPress(key: string) {
      if (isFinished) return;
      if (!hasStarted) {
        hasStarted = true;
        startTime = Date.now();
        startTimer();
      }
      
      const currentWord = currentSequence[sequenceIndex] || '';
      const isSeparatorSpace = charIndex >= currentWord.length;
      const expected = isSeparatorSpace ? ' ' : currentWord[charIndex];

      if (isSeparatorSpace) {
        if (key === ' ') {
          sequenceIndex++;
          charIndex = 0;
          typedChars++;
          playKeySound(true);
        } else {
          mistakes++;
          timeLeft = Math.max(0, timeLeft - (basePenalty * penaltyMultiplier));
          playKeySound(false);
        }
      } else {
        if (key.toLowerCase() === expected.toLowerCase()) {
          charIndex++;
          typedChars++;
          playKeySound(true);
          // Check if we finished the entire sequence
          if (sequenceIndex === currentSequence.length - 1 && charIndex === currentWord.length) {
            isFinished = true;
            endTime = Date.now();
            if (timer) clearInterval(timer);
            
            // Check accuracy requirement
            if (this.accuracy < minAccuracy * 100) {
              isFailed = true;
            }
          }
        } else {
          mistakes++;
          timeLeft = Math.max(0, timeLeft - (basePenalty * penaltyMultiplier));
          playKeySound(false);
        }
      }

      if (sequenceIndex >= currentSequence.length) {
        isFinished = true;
        endTime = Date.now();
        if (timer) clearInterval(timer);
        
        // Check accuracy requirement
        if (this.accuracy < minAccuracy * 100) {
          isFailed = true;
        }
      }
    },
    reset
  };

  return engine;
}
