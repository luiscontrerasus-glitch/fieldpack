"""Assemble Fieldpack's 2:40 silent picture cut, cue captions, and thumbnail."""

from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SUBMISSION = ROOT / "submission"
FONT_DIR = Path("C:/Windows/Fonts")
SCENES = [
    (0, "01-builder", "Fieldpack / One file for the whole lesson"),
    (14, "07-settings-before", "Choose an Algebra I learning goal"),
    (23, "02-tight-budget", "3,500-byte cap / Required exercise cannot fit"),
    (49, "08-settings-new-goal", "7,262-byte minimum / Raise cap to 7,300 bytes"),
    (65, "04-compare-plans", "Required exercise / Find the break-even point"),
    (75, "10-offline-index", "Browser offline / Open the downloaded file"),
    (87, "09-offline-question", "Work the practice question"),
    (104, "05-working-offline", "Keyboard self-check / Both plans cost $20"),
    (113, "03-baselines", "Same byte cap and required exercise for every method"),
    (123, None, "Expanded graph / 227 feasible goal-weighted scenarios"),
    (146, "01-builder", "luiscontrerasus-glitch.github.io/fieldpack"),
]
CUE_TIMES = [0, 23, 49, 75, 113, 146, 160]


def font(name, size):
    return ImageFont.truetype(str(FONT_DIR / name), size)


def benchmark_card():
    card = Image.new("RGB", (1200, 660), "#f8f6ed")
    draw = ImageDraw.Draw(card)
    draw.text((64, 50), "FIELD TEST / ALGORITHM COMPARISON", font=font("segoeuib.ttf", 21), fill="#285c45")
    draw.text((62, 105), "What did exact search buy?", font=font("georgia.ttf", 63), fill="#173d32")
    draw.text((65, 203), "19 lessons · 3× goal weighting · 227 feasible scenarios", font=font("segoeui.ttf", 26), fill="#49635a")
    for index, (label, wins, ties) in enumerate([
        ("Syllabus order", 203, 24), ("One-pass greedy", 65, 162), ("Multi-start greedy", 21, 206)
    ]):
        top = 274 + 87 * index
        draw.rounded_rectangle((63, top, 1137, top + 68), radius=10, fill="#eaf0df")
        draw.text((87, top + 34), label, font=font("segoeuib.ttf", 27), fill="#173d32", anchor="lm")
        draw.text((1113, top + 34), f"{wins} exact wins  /  {ties} ties", font=font("segoeui.ttf", 25),
                  fill="#173d32", anchor="rm")
    draw.text((65, 568), "+0.09 percentage points on average vs multi-start greedy", font=font("segoeuib.ttf", 25), fill="#285c45")
    draw.text((65, 610), "Author-scored curriculum coverage across a fixed budget sweep.", font=font("segoeui.ttf", 21), fill="#49635a")
    return card


def frame(name, label, destination):
    if name:
        source = Image.open(SUBMISSION / f"{name}.png").convert("RGB")
        scaled = ImageOps.contain(source, (1200, 657), Image.Resampling.LANCZOS)
    else:
        scaled = benchmark_card()
    result = Image.new("RGB", (1280, 720), "#173d32")
    result.paste(scaled, ((1280 - scaled.width) // 2, 6))
    draw = ImageDraw.Draw(result)
    draw.text((47, 687), label, font=font("segoeuib.ttf", 24), fill="#e2f8a2", anchor="lm")
    result.save(destination)


def thumbnail():
    source = Image.open(SUBMISSION / "01-builder.png").convert("RGB")
    draw = ImageDraw.Draw(source)
    draw.rectangle((0, 590, 1280, 720), fill="#f8f6ed")
    draw.text((106, 610), "OFFLINE ALGEBRA", fill="#285c45", font=font("segoeuib.ttf", 19))
    draw.text((103, 666), "One tiny file. A complete lesson.", fill="#173d32", font=font("georgia.ttf", 49), anchor="lm")
    source.save(SUBMISSION / "thumbnail.png")


def timecode(seconds):
    whole, milliseconds = divmod(round(seconds * 1000), 1000)
    minutes, seconds = divmod(whole, 60)
    return f"00:{minutes:02}:{seconds:02},{milliseconds:03}"


def captions():
    script = (SUBMISSION / "narration.md").read_text(encoding="utf-8-sig")
    entries = []
    sections = script.split("\n## ")[1:]
    assert len(sections) == len(CUE_TIMES) - 1
    for index, section in enumerate(sections):
        words = section.strip().split("\n")[-1].split()
        start, end = CUE_TIMES[index:index + 2]
        for offset in range(0, len(words), 11):
            stop = min(offset + 11, len(words))
            begin = timecode(start + (end - start) * offset / len(words))
            finish = timecode(start + (end - start) * stop / len(words))
            entries.append(f"{len(entries) + 1}\n{begin} --> {finish}\n" + " ".join(words[offset:stop]) + "\n")
    (SUBMISSION / "captions.srt").write_text("\n".join(entries), encoding="utf-8")


def main():
    with TemporaryDirectory(prefix=".fieldpack-media-", dir=ROOT) as directory:
        work = Path(directory)
        lines = []
        for index, (start, image, label) in enumerate(SCENES):
            end = SCENES[index + 1][0] if index + 1 < len(SCENES) else CUE_TIMES[-1]
            filename = f"frame-{index}.png"
            frame(image, label, work / filename)
            lines.append(f"file '{filename}'\nduration {end - start}\n")
        lines.append(f"file '{filename}'\n")
        concat = work / "frames.txt"
        concat.write_text("".join(lines), encoding="ascii")
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-y",
                        "-f", "concat", "-safe", "0", "-i", str(concat), "-t", str(CUE_TIMES[-1]),
                        "-vf", "fps=24,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "20",
                        "-movflags", "+faststart", str(SUBMISSION / "fieldpack-demo.mp4")], check=True)
    thumbnail()
    captions()


if __name__ == "__main__":
    main()
