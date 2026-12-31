"""Records every sentence of the page in the voices of voices/voices.json, with Kokoro (free, runs on this computer).

  .venv/bin/python tools/record.py                 every voice
  .venv/bin/python tools/record.py af_heart        only these voices
  .venv/bin/python tools/record.py --limit 40      only the first sentences, to listen to a change

Finished sentences stay in .cache/recordings, so a second run only makes what is new or changed.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from kokoro import KModel, KPipeline

ROOT = Path(__file__).resolve().parent.parent
VOICES = ROOT / "voices"
CACHE = ROOT / ".cache" / "recordings"
MODEL = "hexgrad/Kokoro-82M"

SAMPLE_RATE = 24_000
# 40 kbit/s without a bit reservoir: every MP3 frame stands alone, so the page can cut and join them. It counts on
# exactly these sizes (5 bytes are 1 ms).
FRAME_BYTES = 120
SENTENCE_PAUSE_FRAMES = 7
LINE_PAUSE_FRAMES = 20
LOUDNESS = 0.08
QUIET = 0.004
EDGE_SAMPLES = SAMPLE_RATE // 25

SAMPLE_TEXT = "A cache keeps a copy of an answer in a fast place, so you don’t have to work it out again. If the data changes, the copy is old."

# How to say what the model gets wrong: other words, or its sounds as [word](/sounds/) for American and British
SAID = [
    (r"\bRedis\b", "[Redis](/ɹˈɛdɪs/)", "[Redis](/ɹˈɛdɪs/)"),
    (r"\bPostgres\b", "[Postgres](/pˈOstɡɹˌɛs/)", "[Postgres](/pˈQstɡɹˌɛs/)"),
    (r"\bPostGIS\b", "[PostGIS](/pˈOstʤˌɪs/)", "[PostGIS](/pˈQstʤˌɪs/)"),
    (r"\b([Ii]dempotency)\b", r"[\1](/ˌIdəmpˈOtᵊnsi/)", r"[\1](/ˌIdəmpˈQtᵊnsi/)"),
    (r"\b([Ii]dempotent)\b", r"[\1](/ˌIdəmpˈOtᵊnt/)", r"[\1](/ˌIdəmpˈQtᵊnt/)"),
    (r"\bJSON\b", "Jason", "Jason"),
    (r"\bPKCE\b", "pixy", "pixy"),
    (r"\bOWASP\b", "[OWASP](/ˈOwˌɑsp/)", "[OWASP](/ˈQwˌɒsp/)"),
    (r"\bCAP\b", "cap", "cap"),
    (r"\bSHA\b", "shah", "shah"),
    (r"\bINCR\b", "increment", "increment"),
    (r"\bGEOSEARCH\b", "geo search", "geo search"),
    (r"\bDOMPurify\b", "dom purify", "dom purify"),
    (r"\bx7Kp2\b", "X 7 K P 2", "X 7 K P 2"),
]


def spoken_text(text, is_british):
    for pattern, american, british in SAID:
        text = re.sub(pattern, british if is_british else american, text)
    return text


def trimmed(sound):
    loud = np.flatnonzero(np.abs(sound) > QUIET)
    if not len(loud):
        raise ValueError("the recording is silent")
    return sound[max(0, loud[0] - EDGE_SAMPLES) : loud[-1] + EDGE_SAMPLES]


def to_mp3(sound):
    pcm = (np.clip(sound, -0.99, 0.99) * 32767).astype("<i2").tobytes()
    command = ["lame", "--quiet", "-r", "-s", "24", "--signed", "--bitwidth", "16", "--little-endian", "-m", "m",
               "-b", "40", "--cbr", "--nores", "-t", "-", "-"]
    mp3 = subprocess.run(command, input=pcm, capture_output=True, check=True).stdout
    if not mp3 or len(mp3) % FRAME_BYTES:
        raise ValueError(f"unexpected MP3 size: {len(mp3)} bytes")
    return mp3


class Voice:
    def __init__(self, voice_id, model):
        self.id = voice_id
        self.is_british = voice_id.startswith("b")
        self.pipeline = KPipeline(lang_code=voice_id[0], repo_id=MODEL, model=model)
        self.gain = 1.0
        sample = self.say(SAMPLE_TEXT)
        self.gain = LOUDNESS / float(np.sqrt(np.mean(sample**2)))
        self.sample = to_mp3(sample * self.gain)

    def say(self, text):
        parts = [result.audio.numpy() for result in self.pipeline(spoken_text(text, self.is_british), voice=self.id)]
        return trimmed(np.concatenate(parts)) * self.gain

    def recording(self, text):
        said = spoken_text(text, self.is_british)
        saved = CACHE / self.id / f"{hashlib.sha256(said.encode()).hexdigest()[:24]}.mp3"
        if not saved.exists():
            mp3 = to_mp3(self.say(text))
            unfinished = saved.with_suffix(".part")
            unfinished.write_bytes(mp3)
            unfinished.rename(saved)
        return saved.read_bytes()


def silence(frames):
    # The first frames hold the encoder's start, so take them from the middle
    mp3 = to_mp3(np.zeros(SAMPLE_RATE * 2))
    return mp3[10 * FRAME_BYTES : (10 + frames) * FRAME_BYTES]


def record(voice, sentences):
    (CACHE / voice.id).mkdir(parents=True, exist_ok=True)
    sentence_pause, line_pause = silence(SENTENCE_PAUSE_FRAMES), silence(LINE_PAUSE_FRAMES)
    files = {"ui": bytearray(sentence_pause + line_pause)}
    places, failed, started = {}, [], time.time()
    for count, sentence in enumerate(sentences, 1):
        try:
            mp3 = voice.recording(sentence["text"])
        except (ValueError, subprocess.CalledProcessError) as error:
            failed.append(f"{sentence['text']} ({error})")
            continue
        file = files.setdefault(sentence["file"], bytearray())
        places[sentence["key"]] = [list(files).index(sentence["file"]), len(file), len(mp3)]
        file += mp3
        if count % 200 == 0:
            print(f"{voice.id}: {count} of {len(sentences)}, {time.time() - started:.0f} s", flush=True)
    folder = VOICES / voice.id
    folder.mkdir(exist_ok=True)
    for name, content in files.items():
        (folder / f"{name}.mp3").write_bytes(content)
    (folder / "sample.mp3").write_bytes(voice.sample)
    voice_map = {
        "f": [f"{name}.mp3" for name in files],
        "s": [0, 0, len(sentence_pause)],
        "g": [0, len(sentence_pause), len(line_pause)],
        "c": places,
    }
    (folder / "voice.json").write_text(json.dumps(voice_map, separators=(",", ":")))
    minutes = sum(len(content) for content in files.values()) / 5 / 1000 / 60
    print(f"{voice.id}: done, {len(places)} sentences, {minutes:.0f} minutes, {len(failed)} failed", flush=True)
    return failed


def main():
    known = [voice["id"] for voice in json.loads((VOICES / "voices.json").read_text())]
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("voices", nargs="*", help=f"any of {', '.join(known)}")
    parser.add_argument("--limit", type=int)
    parser.add_argument("--device", choices=["cpu", "mps"], default="cpu")
    options = parser.parse_args()
    unknown = set(options.voices) - set(known)
    if unknown:
        parser.error(f"not in voices/voices.json: {', '.join(unknown)}")
    listed = subprocess.run(["node", ROOT / "tools" / "sentences.ts"], capture_output=True, check=True, text=True)
    sentences = json.loads(listed.stdout)[: options.limit]
    model = KModel(repo_id=MODEL).to(options.device).eval()
    failed = [line for voice_id in options.voices or known for line in record(Voice(voice_id, model), sentences)]
    for line in failed:
        print(f"not recorded: {line}", file=sys.stderr)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
