import json
import subprocess
import sys
from app.inspect_cache import InspectCache
from app.media_runner import _parse_worker_line
from app.worker import _ytdlp_base_opts, classify_ytdlp_error, convert_local_file_for_test


def test_inspect_cache_ttl():
    cache = InspectCache(ttl_sec=60)
    eid = cache.put({"url": "https://youtu.be/x", "preview_url": "https://cdn/v.mp4"})
    assert cache.get(eid)["url"] == "https://youtu.be/x"
    assert cache.get("missing") is None


def test_error_classifier():
    assert classify_ytdlp_error("Sign in to confirm you're not a bot")[0] == "BOT_CHECK"
    assert classify_ytdlp_error("This live event will begin in 2 hours")[0] == "LIVE_UNSUPPORTED"
    assert classify_ytdlp_error("ERROR: Requested format is not available")[0] == "FORMAT_UNAVAILABLE"


def test_real_ffmpeg_trim_and_mp3_cover_art(sample_media, tmp_path):
    out_mp4 = tmp_path / "trimmed.mp4"
    convert_local_file_for_test(
        sample_media["video"], out_mp4, mode="video", fmt="mp4_universal",
        trim_start=1.0, trim_end=2.5,
    )
    probe = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(out_mp4)]
    ))
    dur = float(probe["format"]["duration"])
    assert 1.0 <= dur <= 2.0
    codecs = {s["codec_name"] for s in probe["streams"]}
    assert {"h264", "aac"}.issubset(codecs)

    out_mp3 = tmp_path / "song.mp3"
    convert_local_file_for_test(
        sample_media["video"], out_mp3, mode="audio", fmt="mp3",
        quality="192", embed_metadata=True, title="Track", artist="Artist",
        thumb_path=sample_media["thumb"],
    )
    mp3_probe = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(out_mp3)]
    ))
    assert mp3_probe["format"]["tags"]["title"] == "Track"
    assert any(s.get("disposition", {}).get("attached_pic") == 1 for s in mp3_probe["streams"])


def test_ytdlp_opts_enable_node_js_runtime_and_noprogress():
    opts = _ytdlp_base_opts(None)
    assert "node" in opts["js_runtimes"]
    assert opts["noprogress"] is True


def test_runner_ignores_non_json_stdout_noise():
    assert _parse_worker_line(b"noisy log line\n") is None
    assert _parse_worker_line(b"{broken json\n") is None
    assert _parse_worker_line(b'{"type":"result","data":{"ok":true}}\n') == {
        "type": "result",
        "data": {"ok": True},
    }
