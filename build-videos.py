"""Collects every video id used in the lessons and library, checks on YouTube that it is live, and writes videos.js.
Usage: python3 build-videos.py   (a few seconds: known lengths are reused, only new videos are looked up; prints any video that has gone missing)"""
import re,json,glob,subprocess,urllib.request,urllib.error,concurrent.futures as c
EXTRA='mdXIVQ-asqU 2IFa0tqHrwE h3M00JI8Iwo XduJC5-rX_0 acnUkYNTk90 TfenAMcfEuQ m0vUARbSB_Q 1uxqBry0_1s GkKws4n57f8 W3P3rT0j2gQ 6xdW0bdVkVU GZGY0wPAnus e4PTvXtz4GM U6PoUg7jXsA THr1g4ojRWc ZlZGxzffn1w uReJLIEpg_I cDMtlgNgI6E BKNiy8oSKCg ygwwp1G7brU SdFF0odhNA4'.split()
ids=[]
for f in sorted(glob.glob('lessons-*.js')):
    for m in re.findall(r"\bv:\[([^\]]*)\]",open(f).read()): ids+=re.findall(r"'([\w-]{11})'",m)
ids=list(dict.fromkeys(ids+EXTRA))
try: old=json.loads(re.search(r'=\s*(\{.*\});',open('videos.js').read(),re.S)[1])
except Exception: old={}
def look(i):
    r=subprocess.run(['yt-dlp','--print','%(title)s\t%(channel)s\t%(duration_string)s','--skip-download','https://www.youtube.com/watch?v='+i],capture_output=True,text=True,timeout=40)
    return r.stdout.strip().split('\t') if r.stdout.strip() else None
def one(i):
    dur=(old.get(i) or ['','',''])[2]; err=''
    for _ in range(2):
        try:
            u=f'https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={i}'
            d=json.load(urllib.request.urlopen(u,timeout=8))
            return i,[d['title'],d['author_name'],dur or look(i)[2]],''
        except urllib.error.HTTPError as e:
            err=str(e)
            if e.code==401:   # live, but the owner has turned embedding off; we only link, so that is fine
                r=look(i); return i,r,err
            break
        except Exception as e: err=str(e)
    return i,None,err
with c.ThreadPoolExecutor(12) as e: r=list(e.map(one,ids))
out={i:v for i,v,_ in r if v}
open('videos.js','w').write('/* Written by build-videos.py: id: [title, channel, length] */\nwindow.VIDEOS = '+json.dumps(out,ensure_ascii=False,indent=0)+';\n')
print(len(ids),'used,',len(out),'live'); [print('MISSING',i,e) for i,v,e in r if not v]; print('no length:',[i for i,v in out.items() if not v[2]])
