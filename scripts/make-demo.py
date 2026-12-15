"""Produce the narrated screen-capture demo, captions and Devpost thumbnail on Windows."""

import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import wave

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SUBMISSION = ROOT / "submission"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FONT_DIR = Path("C:/Windows/Fonts")
CHAPTERS = [
    ("01-builder", "A lesson for the other side of the connection"),
    ("02-tight-budget", "3,000-byte cap / Read graphs"),
    ("03-baselines", "Same limit / Three packing methods"),
    ("04-compare-plans", "Compare plans / Prerequisites included"),
    ("05-working-offline", "Connection off / Download opened locally"),
    ("01-builder", "Fieldpack / One file for the whole trip"),
]
LEAD_FRAMES = {1: "07-settings-before", 3: "08-settings-new-goal", 4: "09-offline-question"}


def run(args):
    subprocess.run(args, check=True)


def timecode(seconds):
    millis = round(seconds * 1000)
    whole, millis = divmod(millis, 1000)
    minutes, seconds = divmod(whole, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02}:{minutes:02}:{seconds:02},{millis:03}"


def font(name, size):
    return ImageFont.truetype(str(FONT_DIR / name), size)


def frame(name, label, destination):
    source = Image.open(SUBMISSION / f"{name}.png").convert("RGB")
    result = Image.new("RGB", (1280, 720), "#173d32")
    scaled = ImageOps.contain(source, (1200, 660), Image.Resampling.LANCZOS)
    result.paste(scaled, ((1280 - scaled.width) // 2, 6))
    draw = ImageDraw.Draw(result)
    draw.text((47, 687), label, font=font("segoeuib.ttf", 24), fill="#e2f8a2", anchor="lm")
    result.save(destination)


def thumbnail():
    source = Image.open(SUBMISSION / "01-builder.png").convert("RGB")
    draw = ImageDraw.Draw(source)
    draw.rectangle((0, 539, 1280, 720), fill="#f8f6ed")
    draw.text((106, 572), "OFFLINE ALGEBRA", fill="#285c45", font=font("segoeuib.ttf", 19))
    draw.text((103, 647), "One tiny file. A complete lesson.", fill="#173d32", font=font("georgia.ttf", 49), anchor="lm")
    source.save(SUBMISSION / "thumbnail.png")


def main():
    narration = (SUBMISSION / "narration.md").read_text(encoding="utf-8")
    speech = [section.split("\n", 1)[1].strip() for section in narration.split("\n## ")[1:]]
    assert len(speech) == len(CHAPTERS)
    captions = []
    elapsed = 0.0
    with TemporaryDirectory(prefix=".fieldpack-media-", dir=ROOT) as folder:
        work = Path(folder)
        (work / "speech.json").write_text(json.dumps(speech), encoding="ascii")
        (work / "speech.ps1").write_text(
            'Add-Type -AssemblyName System.Speech\n'
            '$fieldpackSpeech = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot speech.json) | ConvertFrom-Json\n'
            '$fieldpackVoice = New-Object System.Speech.Synthesis.SpeechSynthesizer\n'
            '$fieldpackVoice.Rate = 0\n'
            'for ($i = 0; $i -lt $fieldpackSpeech.Length; $i++) {\n'
            '  $fieldpackVoice.SetOutputToWaveFile((Join-Path $PSScriptRoot "voice-$i.wav"))\n'
            '  $fieldpackVoice.Speak($fieldpackSpeech[$i])\n'
            '  $fieldpackVoice.SetOutputToNull()\n'
            '}\n', encoding="ascii")
        run(["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(work / "speech.ps1")])
        segments = []
        for index, ((image, label), paragraph) in enumerate(zip(CHAPTERS, speech)):
            audio = work / f"voice-{index}.wav"
            with wave.open(str(audio)) as track:
                speech_seconds = track.getnframes() / track.getframerate()
            duration = speech_seconds + 0.7
            lead = min(4.2, duration / 4) if index in LEAD_FRAMES else 0
            frame(image, label, work / f"scene-{index}.png")
            if lead:
                frame(LEAD_FRAMES[index], label, work / f"lead-{index}.png")
            sequence = work / f"scene-{index}.txt"
            pictures = [(f"lead-{index}.png", lead)] if lead else []
            pictures.append((f"scene-{index}.png", duration - lead))
            sequence.write_text("".join(f"file '{name}'\nduration {length:.3f}\n" for name, length in pictures)
                                + f"file '{pictures[-1][0]}'\n", encoding="ascii")
            segment = work / f"segment-{index}.mp4"
            run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(sequence),
                 "-i", str(audio), "-vf", "fps=30,format=yuv420p", "-af", "apad", "-t", f"{duration:.3f}",
                 "-c:v", "libx264", "-crf", "19", "-c:a", "aac", "-ar", "48000", str(segment)])
            segments.append(segment.name)

            words = paragraph.split()
            # Wrap spoken text into short captions, proportional to the spoken word counts.
            for start in range(0, len(words), 12):
                end = min(start + 12, len(words))
                begin_time = elapsed + speech_seconds * start / len(words)
                end_time = elapsed + speech_seconds * end / len(words)
                captions.append(f"{len(captions) + 1}\n{timecode(begin_time)} --> {timecode(end_time)}\n"
                                + " ".join(words[start:end]) + "\n")
            elapsed += round(duration * 30) / 30

        assert elapsed < 180, f"Demo is too long: {elapsed:.1f} seconds"
        concat = work / "segments.txt"
        concat.write_text("".join(f"file '{segment}'\n" for segment in segments), encoding="ascii")
        caption_file = SUBMISSION / "captions.srt"
        caption_file.write_text("\n".join(captions), encoding="utf-8")
        run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(concat),
             "-i", str(caption_file), "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text", "-movflags", "+faststart",
             str(SUBMISSION / "fieldpack-demo.mp4")])
    thumbnail()
    print(f"Demo duration approximately {elapsed:.1f} seconds.")


if __name__ == "__main__":
    main()
