#!/usr/bin/env python3
import difflib
import json
import os
import re
import sys
import unicodedata


def norm(token: str) -> str:
    s = unicodedata.normalize("NFKD", token.lower())
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = re.sub(r"[^a-z0-9]", "", s)
    table = {
        "al": "",
        "tsur": "thur",
        "taur": "thur",
        "dzatun": "zatun",
        "datun": "zatun",
        "dhatun": "zatun",
        "nithaqain": "nitaqain",
        "nitaqayn": "nitaqain",
        "nithaqayn": "nitaqain",
        "quraisy": "quraish",
        "aisyah": "aisha",
        "uraikit": "uraiqit",
        "al-bukhari": "bukhari",
        "albukhari": "bukhari",
    }
    return table.get(s, s)


def main() -> int:
    audio_path, text, lead_s, speech_dur = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    script_tokens = text.split()
    try:
        import shutil
        import subprocess
        import numpy as np  # type: ignore
        from faster_whisper import WhisperModel  # type: ignore

        # Decode via ffmpeg to 16 kHz mono float32 so faster-whisper skips av.open(),
        # whose `metadata_errors` kwarg was removed in newer PyAV releases.
        ffmpeg = shutil.which("ffmpeg")
        if ffmpeg:
            pcm = subprocess.run(
                [ffmpeg, "-v", "error", "-i", audio_path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                check=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
            ).stdout
            audio_input = np.frombuffer(pcm, dtype=np.float32)
            if audio_input.size < 1600:
                raise RuntimeError("decoded audio is empty")
        else:
            audio_input = audio_path

        model_name = os.environ.get("WHISPER_MODEL", "base")
        model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=2)
        segments, _info = model.transcribe(
            audio_input,
            language="id",
            beam_size=5,
            best_of=5,
            word_timestamps=True,
            initial_prompt=text,
            vad_filter=False,
            condition_on_previous_text=False,
            temperature=0.0,
        )
        heard = []
        for seg in segments:
            for w in seg.words or []:
                t0 = max(lead_s, float(w.start))
                t1 = max(t0 + 0.03, float(w.end))
                heard.append({"w": w.word.strip(), "n": norm(w.word), "start": t0, "end": t1})
        if not heard:
            raise RuntimeError("no words returned")

        # Map every exact script token onto monotonic whisper word spans.
        out = []
        hi = 0
        for idx, tok in enumerate(script_tokens):
            nt = norm(tok)
            best = None
            max_look = min(len(heard), hi + 8)
            for j in range(hi, max_look):
                if heard[j]["n"] == nt:
                    best = (j, j + 1, 1.0)
                    break
                if j + 1 < max_look and heard[j]["n"] + heard[j + 1]["n"] == nt:
                    best = (j, j + 2, 0.98)
                    break
                if heard[j]["n"].startswith(nt) and len(nt) >= 4 and j + 1 < max_look:
                    best = (j, j + 2, 0.85)
                    break
                ratio = difflib.SequenceMatcher(None, nt, heard[j]["n"]).ratio()
                penalty = 0.06 * abs(j - hi)
                score = ratio - penalty
                if ratio >= 0.62 and (best is None or score > best[2]):
                    best = (j, j + 1, score)
            if best is not None:
                j0, j1, _sc = best
                t0 = heard[j0]["start"]
                t1 = max(t0 + 0.04, heard[j1 - 1]["end"])
                hi = max(hi, j1 - 1)
            elif out:
                prev = out[-1]
                t0 = prev["end"]
                t1 = t0 + min(0.32, 0.07 + 0.028 * len(nt))
            else:
                t0 = lead_s
                t1 = t0 + min(0.32, 0.07 + 0.028 * len(nt))
            if out and t0 < out[-1]["end"] - 0.02:
                t0 = max(out[-1]["start"] + 0.03, out[-1]["end"] - 0.02)
                t1 = max(t0 + 0.04, t1)
            out.append({"w": tok, "start": round(t0, 3), "end": round(t1, 3)})

        # Clamp inside actual speech span while preserving order.
        lo = max(0.0, lead_s)
        hi_t = max(lo + 0.5, min(lead_s + speech_dur, out[-1]["end"]))
        span = max(0.2, hi_t - lo)
        raw0, raw1 = out[0]["start"], max(out[-1]["end"], out[0]["start"] + 0.2)
        raw_span = max(0.2, raw1 - raw0)
        if raw1 > lead_s + speech_dur + 0.45 or raw0 < lead_s - 0.15:
            prev_end = lo
            for item in out:
                a = lo + ((item["start"] - raw0) / raw_span) * span
                b = lo + ((item["end"] - raw0) / raw_span) * span
                a = max(prev_end, min(hi_t - 0.05, a))
                b = max(a + 0.04, min(hi_t, b))
                item["start"], item["end"] = round(a, 3), round(b, 3)
                prev_end = a + 0.02

        print(json.dumps({"ok": True, "engine": f"faster-whisper-{model_name}", "words": out}))
        return 0
    except Exception as exc:
        print(json.dumps({"ok": False, "engine": "fallback", "error": str(exc)[:300]}))
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
