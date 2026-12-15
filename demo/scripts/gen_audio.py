import math
from pathlib import Path
import struct
import wave

SR = 48000
DUR = 22.0
N = int(SR * DUR)


def clamp(v: float) -> int:
    return max(-32767, min(32767, int(v * 32767.0)))


def load_lofi_stereo(raw_path: Path) -> tuple[list[float], list[float]]:
    left = [0.0] * N
    right = [0.0] * N
    with wave.open(str(raw_path), "rb") as wf:
        raw = wf.readframes(N)
    samples = struct.unpack(f"<{len(raw) // 2}h", raw)
    total_pairs = min(N, len(samples) // 2)
    for i in range(total_pairs):
        t = i / SR
        fade_in = min(1.0, t / 0.8)
        fade_out = min(1.0, (DUR - t) / 1.8)
        gain = 0.28 * fade_in * fade_out
        left[i] = (samples[2 * i] / 32767.0) * gain
        right[i] = (samples[2 * i + 1] / 32767.0) * gain
    return left, right


def main() -> None:
    pub = Path(__file__).resolve().parent.parent / "public"
    raw_path = pub / "lofi_raw.wav"
    out = pub / "lofi_mix.wav"
    left, right = load_lofi_stereo(raw_path)

    def add_thump(t0: float, amp: float = 0.22) -> None:
        s0 = int(t0 * SR)
        for k in range(int(0.40 * SR)):
            idx = s0 + k
            if idx >= N:
                break
            dt = k / SR
            f = 92.0 * math.exp(-dt * 8.0) + 34.0
            v = amp * math.exp(-dt * 9.0) * math.sin(2.0 * math.pi * f * dt)
            left[idx] += v
            right[idx] += v

    def add_whoosh(t0: float, amp: float = 0.065) -> None:
        s0 = int(t0 * SR)
        length = int(0.35 * SR)
        for k in range(length):
            idx = s0 + k
            if idx >= N:
                break
            dt = k / SR
            p = dt / 0.35
            env = math.sin(math.pi * p) ** 1.6
            f = 180.0 + 420.0 * p
            v = amp * env * (math.sin(2.0 * math.pi * f * dt) + 0.35 * math.sin(2.0 * math.pi * (f * 1.5) * dt))
            left[idx] += v * 0.92
            right[idx] += v * 1.08

    def add_click(t0: float, pitch: float = 1200.0, amp: float = 0.16) -> None:
        s0 = int(t0 * SR)
        for k in range(int(0.055 * SR)):
            idx = s0 + k
            if idx >= N:
                break
            dt = k / SR
            v = amp * math.exp(-dt * 95.0) * (
                0.7 * math.sin(2.0 * math.pi * pitch * dt)
                + 0.3 * math.sin(2.0 * math.pi * (pitch * 2.1) * dt)
            )
            left[idx] += v
            right[idx] += v

    def add_chime(t0: float, amp: float = 0.14) -> None:
        for offset, freq in [(0.0, 587.33), (0.10, 880.0)]:
            s0 = int((t0 + offset) * SR)
            for k in range(int(0.75 * SR)):
                idx = s0 + k
                if idx >= N:
                    break
                dt = k / SR
                v = amp * math.exp(-dt * 5.5) * (
                    0.8 * math.sin(2.0 * math.pi * freq * dt)
                    + 0.2 * math.sin(2.0 * math.pi * (freq * 2.0) * dt)
                )
                left[idx] += v
                right[idx] += v

    add_thump(0.35)
    for wt in [2.40, 18.90]:
        add_whoosh(wt)
    for ct, pitch in [
        (3.15, 1140.0),
        (4.35, 1280.0),
        (6.20, 1160.0),
        (7.35, 1160.0),
        (8.40, 1340.0),
        (10.50, 1080.0),
        (12.10, 1320.0),
        (14.00, 1220.0),
        (17.20, 1260.0),
        (18.10, 1180.0),
    ]:
        add_click(ct, pitch)
    add_chime(16.40)

    with wave.open(str(out), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for l, r in zip(left, right):
            frames += struct.pack("<hh", clamp(l), clamp(r))
        wf.writeframes(frames)

    print(f"Generated {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
