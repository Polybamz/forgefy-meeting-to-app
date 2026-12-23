import { describe, expect, it } from "vitest";
import { addTranscriptLine, type TranscriptLine } from "../transcript";

const line = (text: string, interim = false): TranscriptLine => ({ text, timestamp: 0, interim });

describe("addTranscriptLine", () => {
  it("replaces a growing interim line instead of stacking updates", () => {
    let lines: TranscriptLine[] = [];
    lines = addTranscriptLine(lines, line("we need", true));
    lines = addTranscriptLine(lines, line("we need a login", true));
    lines = addTranscriptLine(lines, line("We need a login page."));
    expect(lines.map((l) => l.text)).toEqual(["We need a login page."]);
  });

  it("keeps final lines and appends after them", () => {
    let lines = [line("First.")];
    lines = addTranscriptLine(lines, line("second", true));
    expect(lines.map((l) => l.text)).toEqual(["First.", "second"]);
  });

  it("appends finals from sources that never send interim text", () => {
    const lines = addTranscriptLine([line("Hello.")], line("World."));
    expect(lines).toHaveLength(2);
  });
});
