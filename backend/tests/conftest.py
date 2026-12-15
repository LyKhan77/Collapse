import subprocess
from pathlib import Path
import pytest


@pytest.fixture
def sample_media(tmp_path: Path) -> dict[str, Path]:
    video = tmp_path / "sample.mp4"
    thumb = tmp_path / "thumb.jpg"
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-f", "lavfi", "-i", "testsrc=duration=4:size=320x180:rate=30",
            "-f", "lavfi", "-i", "sine=frequency=440:duration=4",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac",
            str(video),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "lavfi", "-i", "color=c=white:s=320x180:d=1",
            "-frames:v", "1", str(thumb),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    return {"video": video, "thumb": thumb}
