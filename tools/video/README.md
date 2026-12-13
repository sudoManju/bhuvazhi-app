# About BhuVazhi video

The home page and About page show a 1 min 45 s animated explainer, split by persona:

- **Citizens:** visitor or student, local contributor, citizen reporter, and what to do when a case stalls.
- **Institutions:** moderator, Tahsildar, scholar, DAMH / ASI / Muzrai, custodian, urban planner, tourism and transit.

Beside the video, a "I am a…" chooser jumps to each persona's part and highlights the part that is playing. The video has no sound. Text is on screen in English with Kannada names. Kannada captions (draft, needs native review) are a caption track, and the page has a full transcript.

The video is made from real screens of the prototype, so it can be re-made whenever the screens change:

```sh
cd app && python3 -m http.server 8000 &             # 1. serve the prototype
python3 tools/video/basemap.py /tmp/tiles            # 2. optional: illustrative map tiles, for machines with no internet
TILES=/tmp/tiles node tools/video/shots.js http://localhost:8000/ tools/video/out   # 3. capture screens (leave TILES out to use OpenStreetMap)
node tools/video/record.js tools/video/out           # 4. play and record the explainer
node tools/video/make.js tools/video/out             # 5. trim, compress (ffmpeg) and write the site files
```

- `scenes.js`: the storyboard (persona, English and Kannada lines, screens, timing). Edit text here.
- `explainer.html`: the animated scenes. `record.js` loads the logo from `app/favicon.svg`.
- `make.js` writes `app/media/about-bhuvazhi.mp4`, `about-poster.jpg`, `about.en.vtt`, `about.kn.vtt` and `app/js/video.js` (chapters and transcript).
- Test seeking with a server that supports range requests (GitHub Pages does; `python3 -m http.server` does not).

`basemap.py` draws an illustrative map (rough lakes, parks and roads near Bengaluru, not real geography). The video shows fictional sample data and is licensed CC BY 4.0, like the rest of the design.
