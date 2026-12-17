"""Render the final Fieldpack picture cut from recorded Chromium interaction frames."""
from functools import lru_cache
import argparse
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import textwrap

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SUB = ROOT / "submission"
W, H = 1920, 1080
FONT_FILE = ROOT / "site" / "PlusJakartaSans.ttf"
INK, DEEP, PAPER, WHITE = "#26352b", "#315c42", "#fbfaf6", "#fffefa"
GOLD, MOSS, MUTED, CLAY = "#efcdb6", "#d8ecb5", "#607064", "#754833"
DEMO_EXACT = 0
CHAPTERS = [0, 20, 42, 72, 103, 121, 148, 168]
CHAPTER_LABELS = ["Access", "Author", "Pack", "Study offline", "Algorithm", "Evidence", "Fieldpack"]
BEATS = [
    (0, "opening", 0, "A lesson after the connection drops", ""),
    (11, "home", 4, "Learn first. Prepare later.", "Students study in the library; teachers build the packet in a separate studio."),
    (20, "open-editor", 3, "Start with a shared curriculum", "Import the two-lesson mural starter as editable JSON."),
    (26, "author", 6.5, "Write the final exercise", "Add an explanation, a worked example, and a practice question."),
    (35, "choices", 3, "Build in a self-check", "Choose the correct answer and save the exercise with its prerequisite."),
    (42, "map", 5, "See what comes first", "Area leads to paint coverage, then to deciding how many cans to buy."),
    (57, "budget", 3, "Set a hard cap", "The limit applies to the complete HTML download."),
    (61, "blocked", 0, "6,500 B cannot fit", "Fieldpack blocks export and shows the exact minimum for the full path."),
    (67, "fit", 1.7, "Use the exact minimum", "7,293 B fits the exercise, both earlier lessons, and the reader."),
    (69, "export", 2.5, "Download one HTML file", "The file contains the lesson, feedback, and progress controls."),
    (72, "offline-open", 5, "Open the local file offline", "Network access is disabled in the browser used for this capture."),
    (79, "try-question", 9, "Try the mural question", "Four cans leaves part of the wall uncovered. Five is enough."),
    (90, "correct", 0, "Get feedback immediately", "The right answer marks the lesson complete in the local packet."),
    (94, "save-progress", 4, "Save a progress file", "Carry completion to another device without an account."),
    (99, "restore-progress", 2, "Restore progress offline", "Open the same packet and load the file to resume."),
    (103, "algorithm-path", 0, "Keep the required route", ""),
    (112, "algorithm-prune", 0, "Compare only interchangeable futures", ""),
    (121, "benchmark", 0, "Exact vs. three baselines", ""),
    (148, "credit", 0, "Development disclosure", ""),
    (153, "closing", 0, "Take the lesson with you", ""),
]
GRAPHICS = {"opening", "algorithm-path", "algorithm-prune", "benchmark", "credit", "closing"}
EDITOR = {"open-editor", "author", "choices"}
OFFLINE = {"offline-open", "try-question", "correct", "save-progress", "restore-progress"}


@lru_cache(maxsize=90)
def font(size, style="regular"):
    face=ImageFont.truetype(str(FONT_FILE), size)
    face.set_variation_by_name("Bold" if style in {"bold","ital"} else "SemiBold" if style in {"serif","mono"} else "Regular")
    return face


def text(draw, xy, value, size=25, color=INK, style="regular", anchor=None):
    draw.text(xy, value, font=font(size, style), fill=color, anchor=anchor)


def wrapped(draw, xy, value, width, size, color, style="regular", gap=None):
    x, y = xy
    rows = []
    line = ""
    for word in value.split():
        proposal = (line + " " + word).strip()
        if line and draw.textlength(proposal, font=font(size,style)) > width:
            rows.append(line)
            line = word
        else:
            line = proposal
    if line:
        rows.append(line)
    for row in rows:
        text(draw, (x,y), row, size, color, style)
        y += gap or round(size*1.28)
    return y


def pill(draw, xy, value, fill=MOSS, color=INK):
    x,y=xy
    length = int(draw.textlength(value,font=font(21,"bold"))) + 34
    draw.rounded_rectangle((x,y,x+length,y+43), radius=7, fill=fill)
    text(draw,(x+17,y+22),value,21,color,"bold","lm")
    return length


def branded(canvas, chapter):
    d=ImageDraw.Draw(canvas)
    d.rounded_rectangle((70,45,116,91),radius=11,fill=MOSS)
    d.rounded_rectangle((82,54,105,83),radius=3,fill=WHITE,outline=DEEP,width=2)
    d.line((87,66,99,66),fill=DEEP,width=2)
    d.ellipse((87,71,91,75),fill=DEEP)
    d.ellipse((97,71,101,75),fill=DEEP)
    d.line((91,73,97,73),fill=DEEP,width=2)
    text(d,(132,66),"Fieldpack",31,WHITE,"bold","lm")
    text(d,(1838,66),f"{chapter+1:02} / {CHAPTER_LABELS[chapter].upper()}",21,MOSS,"mono","rm")
    d.line((70,100,1850,100),fill="#637e68",width=1)
    return d


def footer(draw, chapter, note):
    draw.line((70,1008,1850,1008),fill="#637e68",width=1)
    text(draw,(70,1037),note,20,MOSS,"regular","lm")
    for index in range(len(CHAPTER_LABELS)):
        x=1621+index*32
        draw.rectangle((x,1034,x+23,1039),fill=GOLD if index<=chapter else "#647b69")


def browser_frame(frame, beat, chapter, captures):
    _, key, _, title, subtitle = beat
    source=Image.open(captures/frame["name"]).convert("RGB")
    crop=(450,0,1430,900) if key in EDITOR else ((290,0,1150,900) if key in OFFLINE else (0,0,1440,900))
    page=ImageOps.contain(source.crop(crop),(1420,857),Image.Resampling.LANCZOS)
    canvas=Image.new("RGB",(W,H),INK)
    d=branded(canvas,chapter)
    x=70+(1420-page.width)//2
    y=123
    d.rounded_rectangle((65,118,1496,986),radius=14,fill="#243b30",outline="#657e6a",width=1)
    canvas.paste(page,(x,y))
    d=ImageDraw.Draw(canvas)
    if frame["pointer"]:
        px,py=frame["pointer"]
        if crop[0]<px<crop[2] and crop[1]<py<crop[3]:
            cx=x+round((px-crop[0])*page.width/(crop[2]-crop[0]))
            cy=y+round((py-crop[1])*page.height/(crop[3]-crop[1]))
            if frame["pressed"]:
                d.ellipse((cx-18,cy-18,cx+18,cy+18),outline="#a04a24",width=4)
            p=[(cx,cy),(cx+6,cy+27),(cx+11,cy+17),(cx+21,cy+17)]
            d.polygon(p,fill=INK,outline=WHITE,width=2)
    marker = "LOCAL FILE  /  OFFLINE" if key in OFFLINE else ("LEARNING PLATFORM" if key=="home" else "TEACHER STUDIO" if chapter<=1 else "EXACT BYTE BUDGET")
    text(d,(1530,171),marker,19,GOLD,"mono")
    y=wrapped(d,(1528,219),title,312,43,WHITE,"serif",54)
    y=wrapped(d,(1530,y+20),subtitle,295,25,MOSS,"regular",36)
    if key=="blocked":
        pill(d,(1530,y+24),f"{DEMO_EXACT-6500:,} B over cap",GOLD)
    elif key=="fit":
        pill(d,(1530,y+24),"Exact fit",MOSS)
    elif key in {"correct","restore-progress"}:
        pill(d,(1530,y+24),"Connection off",MOSS)
    footer(d,chapter,"Screen capture of Fieldpack • " + ("network disabled" if key in OFFLINE else "frozen release"))
    return canvas


def soft_card(d, box, fill=PAPER):
    d.rounded_rectangle(box, radius=12, fill=fill)


def render_graphic(beat, chapter, captures, cover=False):
    _, key, _, _, _=beat
    c=Image.new("RGB",(W,H),INK)
    d=branded(c,chapter)
    if key in {"opening","closing"}:
        text(d,(78,177),"FIELDPACK   /   RYZE HACKS 2026",24,GOLD,"mono")
        if key=="opening":
            text(d,(75,267),"The assignment arrives.",88,WHITE,"serif")
            text(d,(75,383),"The connection drops.",93,GOLD,"ital")
            text(d,(78,551),"Worked example. Practice. Feedback.",34,MOSS,"regular")
        else:
            text(d,(75,257),"Take the lesson",112,WHITE,"serif")
            text(d,(75,400),"with you.",120,GOLD,"ital")
            text(d,(82,571),"luiscontrerasus-glitch.github.io/fieldpack",32,MOSS,"mono")
        soft_card(d,(1087,170,1830,913),PAPER)
        shot_name="home-000.jpg" if key=="opening" else "correct-000.jpg"
        source=Image.open(captures/shot_name)
        crop=(0,0,1440,900) if key=="opening" else (377,287,1072,889)
        fitted=ImageOps.contain(source.crop(crop),(685,578),Image.Resampling.LANCZOS)
        c.paste(fitted,(1087+(743-fitted.width)//2,217))
        d=ImageDraw.Draw(c)
        label = "A learning platform, then an offline file" if key=="opening" else "Actual offline exercise"
        text(d,(1120,838),label,30,INK,"bold")
        if key=="opening":
            text(d,(80,839),"One HTML file, ready to open offline.",31,WHITE,"bold")
        else:
            text(d,(80,839),"Accessible Education  /  Fieldpack",29,WHITE,"bold")
        footer(d,chapter,"A teacher builds it. A student takes it offline.")
    elif key=="credit":
        text(d,(77,269),"Development disclosure",85,WHITE,"serif")
        text(d,(82,427),"Built with substantial assistance from OpenAI Codex.",43,GOLD,"bold")
        text(d,(84,524),"The application and exported packets run without an AI model.",31,MOSS)
        footer(d,chapter,"Fieldpack  /  Ryze Hacks 2026")
    elif key=="algorithm-path":
        text(d,(74,169),"The required path comes first.",76,WHITE,"serif")
        text(d,(79,277),"Count the real file, including the reader and the exercises.",32,MOSS)
        cards=[("01","Area","Measure the wall."),("02","Coverage","Convert area to liters."),("03","Purchase","Round up to whole cans.")]
        for i,(num,title,body) in enumerate(cards):
            x=78+i*604
            soft_card(d,(x,421,x+528,701),PAPER if i<2 else GOLD)
            text(d,(x+30,467),num,25,CLAY,"mono")
            text(d,(x+27,515),title,59,INK,"serif")
            text(d,(x+28,614),body,28,INK)
            if i<2:
                text(d,(x+565,546),"→",45,GOLD,"bold","mm")
        text(d,(82,804),"Required lesson + all prerequisites + the HTML reader",34,MOSS,"bold")
        footer(d,chapter,"Then use spare bytes for the highest-priority feasible additions.")
    elif key=="algorithm-prune":
        text(d,(74,169),"Keep the smaller candidate.",73,WHITE,"serif")
        text(d,(79,275),"Compare two partial packets only when they leave the same future lesson choices.",32,MOSS)
        for x, name, cost, badge in [(80,"Partial packet A","1,500 B","Keep"),(980,"Partial packet B","1,750 B","Drop")]:
            soft_card(d,(x,401,x+850,690))
            text(d,(x+31,430),name.upper(),24,CLAY,"mono")
            text(d,(x+26,477),cost,72,INK,"serif")
            text(d,(x+31,602),"Same 8 priority points",30,MUTED)
            pill(d,(x+680,491),badge,GOLD if badge=="Keep" else "#e2ded0")
        text(d,(80,790),"Independent check: enumerate legal packets and compare score and size.",34,WHITE,"bold")
        footer(d,chapter,"Illustrative costs and scores • real benchmark follows")
    else:
        text(d,(75,155),"What did exact search buy?",76,WHITE,"serif")
        text(d,(79,264),"19-lesson graph • goal weighting enabled • 185 feasible settings",31,MOSS)
        for index,(name,wins,ties) in enumerate([("Syllabus order",129,56),("One-pass greedy",39,146),("Multi-start greedy",7,178)]):
            y=364+index*113
            soft_card(d,(77,y,1843,y+94),PAPER)
            text(d,(108,y+47),name,34,INK,"bold","lm")
            x=632
            d.rounded_rectangle((x,y+35,x+595,y+59),radius=5,fill="#b9c9b0")
            d.rectangle((x,y+35,x+round(595*wins/185),y+59),fill="#366343")
            text(d,(1804,y+47),f"{wins} exact wins  /  {ties} ties",32,INK,"bold","rm")
        text(d,(79,745),"824 of 834",78,GOLD,"serif")
        text(d,(530,783),"ties with multi-start greedy across all feasible cases",32,WHITE,"bold")
        text(d,(82,899),"1,023 benchmark attempts  ·  81 additional exact checks on the 29-lesson fixture",28,MOSS)
        footer(d,chapter,"Scores measure author-assigned coverage. Learner outcomes remain unmeasured.")
    return c


def timecode(value):
    whole, milliseconds = divmod(round(value*1000),1000)
    minutes, seconds = divmod(whole,60)
    return f"00:{minutes:02}:{seconds:02},{milliseconds:03}"


def captions():
    script=(SUB/"narration.md").read_text(encoding="utf-8-sig")
    sections=script.split("\n## ")[1:]
    assert len(sections)==len(CHAPTERS)-1
    entries=[]
    for index,section in enumerate(sections):
        body=[line for line in section.strip().splitlines()[1:] if line.strip() and not line.startswith("[")]
        words=" ".join(body).split()
        start,end=CHAPTERS[index:index+2]
        for offset in range(0,len(words),11):
            stop=min(offset+11,len(words))
            begin=timecode(start+(end-start)*offset/len(words))
            finish=timecode(start+(end-start)*stop/len(words))
            words_wrapped="\n".join(textwrap.wrap(" ".join(words[offset:stop]),width=47))
            entries.append(f"{len(entries)+1}\n{begin} --> {finish}\n{words_wrapped}\n")
    (SUB/"captions.srt").write_text("\n".join(entries),encoding="utf-8")


def thumbnail(captures):
    c = Image.new("RGB",(1280,720),INK)
    d=ImageDraw.Draw(c)
    text(d,(64,54),"FIELDPACK  /  RYZE HACKS 2026",23,GOLD,"mono")
    text(d,(59,119),"Lessons that",64,WHITE,"serif")
    text(d,(59,200),"travel offline.",66,GOLD,"bold")
    text(d,(65,306),"Author it. Set the cap. Take it offline.",27,MOSS,"regular")
    screenshot=Image.open(captures/"correct-000.jpg")
    crop=screenshot.crop((500,460,1140,900))
    fitted=ImageOps.contain(crop,(541,434),Image.Resampling.LANCZOS)
    d.rounded_rectangle((662,226,1234,685),radius=12,fill=PAPER)
    c.paste(fitted,(662+(572-fitted.width)//2,237))
    d=ImageDraw.Draw(c)
    text(d,(64,574),f"{DEMO_EXACT:,} B",75,WHITE,"serif")
    text(d,(67,669),"One interactive offline packet",23,GOLD,"bold")
    c.save(SUB/"demo-thumbnail.png",optimize=True)


def main():
    global DEMO_EXACT
    parser=argparse.ArgumentParser()
    parser.add_argument("capture",type=Path)
    args=parser.parse_args()
    captures=args.capture.resolve()
    data=json.loads((captures/"capture.json").read_text(encoding="utf-8"))
    assert data["exact"]>data["cap"]==6500,"Capture must demonstrate the blocked 6,500-byte budget."
    DEMO_EXACT=data["exact"]
    ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
    with TemporaryDirectory(prefix=".demo-render-",dir=ROOT) as folder:
        work=Path(folder)
        seq=[]
        previous=None
        previous_chapter=-1
        def emit(image,seconds):
            name=f"frame-{len(seq):04}.jpg"
            image.save(work/name,quality=93,subsampling=0)
            seq.append((name,seconds))
        for i,beat in enumerate(BEATS):
            start,key,motion,_,_=beat
            end=BEATS[i+1][0] if i+1<len(BEATS) else CHAPTERS[-1]
            chapter=max(i for i,start_time in enumerate(CHAPTERS[:-1]) if start>=start_time)
            cross=.20 if previous is not None and chapter!=previous_chapter else 0
            count=4 if cross else 0
            if key in GRAPHICS:
                first=last=render_graphic(beat,chapter,captures)
                if key=="benchmark":
                    first.save(SUB/"benchmark-graphic.png",optimize=True)
                for step in range(1,count+1):
                    emit(Image.blend(previous,first,step/(count+1)),cross/count)
                emit(last,end-start-cross)
            else:
                records=data["manifest"][key]
                first=browser_frame(records[0],beat,chapter,captures)
                for step in range(1,count+1):
                    emit(Image.blend(previous,first,step/(count+1)),cross/count)
                if motion and len(records)>1:
                    # Retain actual cursor motion, scroll frames and the pressed frame from each gesture.
                    for record in records:
                        emit(browser_frame(record,beat,chapter,captures),motion/len(records))
                last=browser_frame(records[-1],beat,chapter,captures)
                emit(last,end-start-cross-motion)
            previous=last
            previous_chapter=chapter
        timeline=work/"timeline.txt"
        timeline.write_text("".join(f"file '{name}'\nduration {seconds:.6f}\n" for name,seconds in seq)
                            + f"file '{seq[-1][0]}'\n",encoding="ascii")
        subprocess.run([ffmpeg,"-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",str(timeline),
                        "-t",str(CHAPTERS[-1]),"-vf","fps=30,format=yuv420p","-an","-c:v","libx264","-preset","fast",
                        "-crf","19","-movflags","+faststart",str(SUB/"fieldpack-demo.mp4")],check=True)
    thumbnail(captures)
    captions()
    print("Rendered 2:48 at 1920×1080, with silent picture, recording cues, benchmark graphic and custom cover.")


if __name__=="__main__":
    main()
