import { fmtTime, parseTime, buildSpecSummary } from "./format";

test("formats and parses timecodes cleanly", () => {
  expect(fmtTime(72)).toBe("01:12");
  expect(fmtTime(3661)).toBe("1:01:01");
  expect(parseTime("02:45")).toBe(165);
  expect(Number.isNaN(parseTime("abc"))).toBe(true);
});

test("builds live summary string", () => {
  expect(
    buildSpecSummary({
      mode: "audio",
      format: "mp3",
      quality: "320",
      embedMetadata: true,
      trim: true,
      start: 10,
      end: 70,
      duration: 180,
    })
  ).toContain("MP3 · 320 kbps · tags");
});
