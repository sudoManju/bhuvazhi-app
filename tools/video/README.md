# About BhuVazhi video

The home page and About page show a 2 min 48 s walkthrough of the prototype for every role: citizens and visitors, the citizen app, moderators, the Tahsildar, scholars, DAMH / ASI / Muzrai, custodians, planners, and what happens when a case stalls. It has no sound. The explanation is shown on screen in English, and Kannada captions (draft, needs native review) are available as a caption track.

The video is recorded from the prototype itself, so it can be re-made whenever the screens change.

```sh
# 1. Serve the prototype
cd app && python3 -m http.server 8000 &
# 2. Record (needs Node and Playwright with Chromium). With internet access, map tiles load from OpenStreetMap.
node tools/video/record.js http://localhost:8000/ tools/video/out
#    No internet? Add STUB_TILES=path/to/any-256px.png to draw a plain map background instead.
# 3. Trim, compress and write the site files (needs ffmpeg)
node tools/video/make.js tools/video/out
```

`make.js` writes `app/media/about-bhuvazhi.mp4`, `about-poster.jpg`, `about.en.vtt`, `about.kn.vtt` and `app/js/video.js` (chapters and transcript). On-screen text lives in `record.js`; Kannada captions in `captions.kn.json` (one entry per caption, same order).

The video shows fictional sample data. It is licensed CC BY 4.0, like the rest of the design.
