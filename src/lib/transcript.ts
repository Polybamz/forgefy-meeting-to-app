export interface TranscriptLine {
  text: string;
  speaker?: string;
  timestamp: number;
  /** Still being spoken: the next transcript message replaces this line. */
  interim?: boolean;
}

/**
 * Add a live `transcript` message to the lines shown. Live transcription sends
 * interim text (`is_final: false`) that grows while someone speaks, then the
 * final text for the same words — each replaces the trailing interim line
 * instead of stacking a new line per update.
 */
export function addTranscriptLine(prev: TranscriptLine[], line: TranscriptLine): TranscriptLine[] {
  const last = prev[prev.length - 1];
  return last?.interim ? [...prev.slice(0, -1), line] : [...prev, line];
}
