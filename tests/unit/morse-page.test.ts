import { describe, expect, it } from "vitest";
import { MORSE_STYLES, decodeMorse, encodeMorse, morseTiming, morseWavBytes } from "@/lib/morse/morse";

describe("morse page", () => {
  it("encodes SOS Hello 123 standard slash format", () => {
    expect(encodeMorse("SOS Hello 123").output).toBe("... --- ... / .... . .-.. .-.. --- / .---- ..--- ...--");
  });
  it("round-trips punctuation", () => {
    const text = "HI, WORLD! HOW? 3.14 @ #";
    const enc = encodeMorse(text);
    expect(enc.unsupported).toContain("#");
    expect(decodeMorse(enc.output).output).toBe("HI, WORLD! HOW? 3.14 @");
  });
  it("decodes pasted morse with word spaces preserved", () => {
    expect(decodeMorse("... --- ... / .... ..").output).toBe("SOS HI");
    expect(decodeMorse("... --- ...   .... ..").output).toBe("SOS HI");
    expect(decodeMorse("··· −−− ···").output).toBe("SOS");
  });
  it("separator options change word joiner only", () => {
    expect(encodeMorse("HI YOU", "pipe").output).toContain(" | ");
    expect(encodeMorse("HI YOU", "line-per-word").output).toContain("\n");
    expect(encodeMorse("HI YOU", "letter-slashes").output).toContain(" // ");
  });
  it("has 22 unique styles", () => {
    expect(MORSE_STYLES.length).toBe(22);
    const outs = MORSE_STYLES.map((s) => s.render("... --- ... / .... .."));
    expect(new Set(outs).size).toBe(22);
  });
  it("timing scales with WPM and Farnsworth lengthens gaps", () => {
    const fast = morseTiming("... --- ...", { wpm: 30, farnsworth: false }).durationMs;
    const slow = morseTiming("... --- ...", { wpm: 10, farnsworth: false }).durationMs;
    expect(slow).toBeGreaterThan(fast * 2.5);
    const farn = morseTiming(".... .. / .... ..", { wpm: 20, farnsworth: true }).durationMs;
    const plain = morseTiming(".... .. / .... ..", { wpm: 20, farnsworth: false }).durationMs;
    expect(farn).toBeGreaterThan(plain);
  });
  it("WAV bytes have RIFF header and non-trivial length", () => {
    const wav = morseWavBytes("... --- ...", { wpm: 20, farnsworth: false, pitch: 600, waveform: "sine", volume: 0.8 });
    expect(String.fromCharCode(...wav.slice(0, 4))).toBe("RIFF");
    expect(String.fromCharCode(...wav.slice(8, 12))).toBe("WAVE");
    expect(wav.length).toBeGreaterThan(10000);
  });
  it("unknown decode tokens reported", () => {
    const d = decodeMorse("... ...... ...");
    expect(d.unknown).toContain("......");
    expect(d.output).toContain("�");
  });
});
