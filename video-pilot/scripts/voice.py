"""Offline Russian scratch narration; macOS say + FFmpeg. Existing WAVs are reused."""
import json, pathlib, subprocess, tempfile, sys
root=pathlib.Path(__file__).resolve().parents[1]
data=json.loads((root/'src/data/film.json').read_text())
report=[]
for sc in data['scenes']:
 for cue in sc['cues']:
  out=root/'public'/cue['audio']
  if out.exists() and '--force' not in sys.argv: continue
  with tempfile.TemporaryDirectory() as temp:
   aiff=pathlib.Path(temp)/'voice.aiff'
   subprocess.run(['say','-v','Milena','-r','155','-o',str(aiff),cue['text']],check=True)
   raw=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(aiff)]))
   available=cue['duration']-.28
   tempo=max(.85,raw/available)
   # Keep natural speed when a sentence fits, shorten only to preserve the locked edit.
   af=f'atempo={tempo:.6f},loudnorm=I=-16:TP=-1.5:LRA=7,adelay=120,apad,atrim=duration={cue["duration"]},afade=t=out:st={cue["duration"]-.04}:d=0.04'
   subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(aiff),'-af',af,'-ar','48000','-ac','1',str(out)],check=True)
   report.append({'id':cue['id'],'raw':raw,'slot':cue['duration'],'tempo':round(tempo,3)})
   print(f'cue {cue["id"]:02} {raw:.2f}s -> {cue["duration"]:.2f}s, tempo {tempo:.2f}',flush=True)
(root/'out/voice-timing.json').write_text(json.dumps(report,indent=2))
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
cues=[c for s in data['scenes'] for c in s['cues']]
for name,subset in [('svoi-i-chuzhie-full.srt',cues),('svoi-i-chuzhie-preview.srt',[c for c in cues if c['from']<20])]:
 (root/'out'/name).write_text('\n\n'.join(f'{i+1}\n{stamp(c["from"])} --> {stamp(c["from"]+c["duration"])}\n{c["text"]}' for i,c in enumerate(subset))+'\n')
