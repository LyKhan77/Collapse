import { render, screen, fireEvent } from "@testing-library/react";
import { Composer } from "./Composer";

const media = {
  inspect_id: "e1",
  url: "https://youtu.be/abc",
  site: "YouTube",
  video_id: "abc",
  title: "Test Clip",
  uploader: "Author",
  duration: 120,
  source_spec: "1080p",
  resolutions: ["1080p", "720p"],
  thumbnail_url: "https://i.ytimg.com/vi/abc/hq.jpg",
  preview_kind: "youtube" as const,
};

test("WAV disables cover art toggle and Thumbnail switches CTA", () => {
  render(<Composer media={media} onSubmit={async () => {}} onDismiss={() => {}} onToast={() => {}} />);
  fireEvent.click(screen.getByRole("tab", { name: "Audio" }));
  fireEvent.click(screen.getByRole("button", { name: "WAV" }));
  const sw = screen.getByRole("switch", { name: /embed title/i });
  expect(sw.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(screen.getByRole("tab", { name: "Thumbnail" }));
  expect(screen.getByRole("button", { name: /download thumbnail/i })).not.toBeNull();
});

test("Trim toggle reveals TrimPlayer with Play and Set in controls", () => {
  render(<Composer media={{ ...media, preview_kind: "none" }} onSubmit={async () => {}} onDismiss={() => {}} onToast={() => {}} />);
  fireEvent.click(screen.getByRole("switch", { name: /trim clip/i }));
  expect(screen.getByRole("button", { name: /play/i })).not.toBeNull();
  expect(screen.getByRole("button", { name: /set in/i })).not.toBeNull();
});
