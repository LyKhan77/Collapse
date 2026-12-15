import math
from pathlib import Path
import struct
import wave

SR = 48000
DUR = 28.0
N = int(SR * DUR)


def clamp(v: float) -> int:
    return max(-32767, min(32767, int(v * 32767.0)))


def main() -> None:
    out = Path(__file__).resolve().parent.parent / "public" / "soundtrack.wav"
    out.parent.mkdir(parents=True, exist_ok=True)

    # Precompute stereo buffers
    left = [0.0] * N
    right = [0.0] * N

    # 1. Warm dark-monochrome ambient harmonic pad (C2 + G2 + D3 + soft LFO)
    freqs = [(65.41, 0.055), (98.00, 0.032), (146.83, 0.018), (196.00, 0.008)]
    for i in range(N):
        t = i / SR
        fade_in = min(1.0, t / 0.8)
        fade_out = min(1.0, (DUR - t) / 1.5)
        env = fade_in * fade_out
        lfo = 0.78 + 0.22 * math.sin(2.0 * math.pi * 0.14 * t)
        val = sum(amp * math.sin(2.0 * math.pi * f * t) for f, amp in freqs) * env * lfo
        # Subtle stereo width
        left[i] += val * 0.96
        right[i] += val * 1.04

    # 2. Architectural sub-thump at 0.5s (logo collapse)
    def add_thump(t0: float, amp: float = 0.22) -> None:
        s0 = int(t0 * SR)
        length = int(0.45 * SR)
        for k in range(length):
            idx = s0 + k
            if idx >= N:
                break
            dt = k / SR
            f = 92.0 * math.exp(-dt * 7.5) + 34.0
            v = amp * math.exp(-dt * 9.0) * math.sin(2.0 * math.pi * f * dt)
            left[idx] += v
            right[idx] += v

    # 3. Soft monochrome air-sweep whoosh on scene transitions
    def add_whoosh(t0: float, amp: float = 0.07) -> None:
        s0 = int(t0 * SR)
        length = int(0.38 * SR)
        for k in range(length):
            idx = s0 + k
            if idx >= N:
                break
            dt = k / SR
            p = dt / 0.38
            env = math.sin(math.pi * p) ** 1.6
            f = 180.0 + 420.0 * p
            v = amp * env * (math.sin(2.0 * math.pi * f * dt) + 0.35 * math.sin(2.0 * math.pi * (f * 1.5) * dt))
            left[idx] += v * 0.92
            right[idx] += v * 1.08

    # 4. Crisp minimal glass-tap UI click
    def add_click(t0: float, pitch: float = 1180.0, amp: float = 0.14) -> None:
        s0 = int(t0 * SR)
        length = int(0.055 * SR)
        for k in range(length):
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

    # 5. Clean glassy two-tone completion chime
    def add_chime(t0: float, amp: float = 0.12) -> None:
        for offset, freq in [(0.0, 587.33), (0.11, 880.0)]:
            s0 = int((t0 + offset) * SR)
            length = int(0.75 * SR)
            for k in range(length):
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

    add_thump(0.50)
    for wt in [3.50, 9.00, 14.50, 19.50, 24.50]:
        add_whoosh(wt)
    for ct, pitch in [(4.30, 1120.0), (5.20, 1280.0), (6.80, 1180.0), (10.80, 1240.0), (12.60, 1340.0), (15.20, 1080.0)]:
        add_click(ct, pitch)
    add_chime(17.80)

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
