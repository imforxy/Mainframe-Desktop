<p align="center">
  <img src="docs/icon.png" alt="Mainframe icon" width="88" height="88" />
</p>

<h1 align="center">Mainframe</h1>

<p align="center">
  A fast, local Windows desktop media downloader &amp; universal file converter powered by <strong>Electron</strong>, <strong>yt-dlp</strong>, and <strong>FFmpeg</strong>.
  <br />
  No accounts. No tracking. No cloud servers. Built with zero frontend frameworks.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.0.0-2934e4?style=flat-square" alt="Version 2.0.0" />
  <img src="https://img.shields.io/badge/Platform-Windows%20x64-2934e4?style=flat-square" alt="Windows x64" />
  <img src="https://img.shields.io/badge/Electron-33-47848f?style=flat-square&logo=electron&logoColor=white" alt="Electron 33" />
  <img src="https://img.shields.io/badge/Powered%20by-yt--dlp%20%2B%20FFmpeg-181b22?style=flat-square" alt="yt-dlp + FFmpeg" />
  <img src="https://img.shields.io/badge/UI-Vanilla%20HTML%20%2F%20CSS%20%2F%20JS-4b5cff?style=flat-square" alt="Vanilla HTML CSS JS" />
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/preview-light.png" />
    <img src="docs/preview-dark.png" alt="Mainframe Desktop App Preview" width="920" />
  </picture>
</p>

---

## Features

- **Multi-platform video & picture downloads** — Paste links from **YouTube**, **X (Twitter)**, **Threads**, **Pinterest** (including `pin.it`), **TikTok**, **Instagram**, **Facebook**, direct image URLs, or any HTTP/HTTPS media link supported by `yt-dlp`, with live platform detection as you type.
- **MP4 video, MP3 audio & original pictures** — Pick video resolution (`4K`, `2K`, `1080p`, `720p`), MP3 audio bitrate (`320`, `192`, `128` kbps), or picture output format (**Original**, **PNG**, **JPG**, **WEBP**) with live dimensions, duration, and estimated file sizes before downloading.
- **Multi-photo & carousel picker** — Preview multi-image and mixed photo/video posts from **X**, **Threads**, **Pinterest Idea Pins**, and **Instagram** in a selectable thumbnail grid, toggle individual items, and download up to 3 items concurrently.
- **Universal local converter + batch queue** — Convert **Video & Audio** (`MP4`, `MKV`, `MOV`, `WEBM`, `GIF`, `MP3`, `WAV`, `FLAC`, `M4A`, `OGG`), **Images** (`PNG`, `JPG`, `WEBP`, `AVIF`, `ICO`, `BMP`, `SVG`, `TIFF`, `PDF` with thumbnail previews & `1920px`/`1280px`/`800px` resize presets), **Documents** (`PDF`, `DOCX`, `Markdown`, `HTML`, `TXT`), and **Data & Spreadsheets** (`XLSX`, `CSV`, `JSON`, `YAML`, `XML`, `HTML`, `PDF`) — single-file or multi-file batch queue.
- **100% local & private** — Runs directly on your machine using bundled `yt-dlp.exe`, `ffmpeg.exe`, and native Electron/Node extractors. No accounts, cookies, analytics, or external backend servers.
- **Native Windows desktop experience** — Custom download folder picker (defaults to `Downloads`), native Windows taskbar progress bar, one-click **Open file** and **Show in folder** actions, single-instance window focus, and session download history.
- **Real-time multi-stage progress** — Tracks video download, audio download, picture/gallery download, FFmpeg muxing/MP3 conversion, local image conversion, and file saving with live download speed (`KB/s` / `MB/s`) and instant cancellation.
- **Light & dark themes** — Follows your Windows color scheme automatically with an instant header toggle saved locally.
- **Zero-framework custom UI** — Pure HTML, CSS, and JavaScript featuring a subtle ASCII wave background, animated 7-platform `Sources → Mainframe → Your device` SVG pipeline, pixel Clawd mascots, and a WebGL2 liquid-metal `FORXY` footer.

> See [Version2.md](Version2.md) for the full v2.0 changelog.

---

## Supported Output Formats

| Format | Container / Codec | Tiers / Options | Notes |
| --- | --- | --- | --- |
| **Video** | `.mp4` (H.264 / AAC direct or merged via FFmpeg) | `4K (2160p)`, `2K (1440p)`, `1080p`, `720p` | Automatically filtered to resolutions available on the source; defaults to `1080p` |
| **Audio** | `.mp3` (extracted & transcoded via FFmpeg) | `320k`, `192k`, `128k` kbps | Works on both `yt-dlp` and direct X/Threads/Pinterest videos; defaults to `320 kbps` |
| **Picture / Gallery** | Original (`.jpg`, `.png`, `.webp`, `.gif`) or converted | `Original`, `PNG`, `JPG`, `WEBP` | Full-resolution downloads with optional local format conversion and per-item carousel selection |

Files are saved as `<sanitized-title>_<quality>.<mp4|mp3>`, `<sanitized-title>.<ext>`, or `<sanitized-title>_1.<ext>` (for multi-item posts) with automatic collision deduplication (`(1)`, `(2)`, …).

---

## Getting Started (Development)

### Prerequisites

- **Windows 10 / 11 (x64)**
- **Node.js 20+** and **npm**

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/imforxy/Mainframe-Desktop.git
cd Mainframe-Desktop

# 2. Install dependencies (automatically stages Electron, yt-dlp.exe & ffmpeg.exe)
npm install

# 3. Launch the Electron app
npm start
```

> `resources/bin/` is gitignored and populated automatically during `npm install` (and verified before `npm start` / `npm run build`). Run `npm run fetch-binaries` anytime to force-update `yt-dlp.exe` to the latest GitHub release.

---

## Building Windows Executables

Package Mainframe into self-contained Windows `.exe` builds (with Electron, `yt-dlp.exe`, `ffmpeg.exe`, and all converter modules bundled inside — no runtime setup required on target machines):

```bash
# Build installer_mainframe.exe and portable_mainframe.exe into dist/
npm run build
```

Other build commands:
- `npm run dist:exe` — Builds both `.exe` artifacts (automatically fetches `yt-dlp.exe` / `ffmpeg.exe` only if missing).
- `npm run dist` — Force-fetches the latest `yt-dlp.exe` release first, then builds both `.exe` artifacts.

Outputs are generated in `dist/`:
- **`portable_mainframe.exe`** — Single self-contained executable; double-click and run with no installation.
- **`installer_mainframe.exe`** — Standard Windows NSIS setup wizard with custom install directory, Desktop & Start Menu shortcuts, and uninstaller.

> **Note on Windows SmartScreen:** Unsigned local builds may trigger a *"Windows protected your PC"* prompt on first launch on another machine. Select **More info → Run anyway** to start the app.

---

## Architecture & Security

```text
[Renderer: index.html + styles.css + app.js]
        │  window.mainframe.*
        ▼
[Preload: preload.js (contextBridge)]
        │  ipcRenderer.invoke / ipcRenderer.on
        ▼
[Main: main.js]
   ├── url.js            (URL validation + DNS/IP SSRF guard)
   ├── social.js         (Fast native extractors for X, Threads, Pinterest, IG photos & direct images)
   ├── social-browser.js (Isolated offscreen Chromium fallback for JS-hydrated posts)
   ├── ytdlp.js          (CLI args, metadata summarizer, progress parser, filename sanitizer)
   ├── Direct streaming  (Pictures, carousels, direct MP4s + FFmpeg MP3 / local image conversion)
   └── spawn(yt-dlp.exe, [... --ffmpeg-location ffmpeg.exe])
         ├── Resolve  → --dump-single-json metadata & size estimates
         └── Download → temp job folder → move to save directory → cleanup
```

### Project Layout

```text
Mainframe-Desktop/
├── build/
│   ├── icon.svg             # Master vector app icon
│   └── icon.ico             # Multi-size Windows app & installer icon (16–256 px)
├── src/
│   ├── main.js              # Electron main process, IPC handlers, job & window lifecycle
│   ├── preload.js           # Safe contextBridge API (window.mainframe)
│   ├── url.js               # Strict HTTP/HTTPS validator + private/local IP SSRF guard
│   ├── social.js            # Native extractors for X, Threads, Pinterest, IG photos & direct images
│   ├── social-browser.js    # Sandboxed offscreen Electron fallback for JS-hydrated pages
│   ├── ytdlp.js             # yt-dlp argument builders, size estimator, progress & error parsers
│   ├── converter.js         # Unified converter registry, FFmpeg args & progress tracker
│   ├── converters/          # Sandboxed image, document, spreadsheet/data & PDF helpers
│   └── renderer/
│       ├── index.html       # Single-page UI markup + strict CSP
│       ├── styles.css       # Light/dark theme tokens, layout, controls, animations
│       ├── theme-init.js    # Synchronous pre-paint theme initializer
│       ├── app.js           # UI state machine, gallery picker, batch queue, canvas & WebGL2 effects
│       ├── assets/          # App PNG icon and animated Clawd SVG mascots
│       └── fonts/           # Bundled local Rubik display font
├── scripts/
│   ├── before-pack.cjs      # Ensures yt-dlp.exe & ffmpeg.exe exist before packaging
│   ├── after-pack.cjs       # Verifies bundled binaries & embeds Windows icon/PE metadata
│   └── fetch-binaries.mjs   # Self-healing Electron, yt-dlp.exe & ffmpeg.exe installer
├── docs/                    # README icon and preview screenshots
├── Version2.md              # v2.0 release notes and changelog
└── package.json             # Scripts and electron-builder Windows config
```

### Built-in Safety Guards

- **Isolated renderer & offscreen browser** — `contextIsolation: true`, `nodeIntegration: false`, DevTools disabled in packaged builds, strict Content Security Policy, and an isolated offscreen extraction session that blocks `file://`, `localhost`, private IPs, and popup windows.
- **URL, redirect & SSRF protection** — Allows only `http:` / `https:` on default ports (`80` / `443`), rejects embedded credentials, validates every HTTP redirect hop via DNS/IP checks to block loopback, private RFC1918, CGNAT, link-local, and multicast IPv4/IPv6 targets, and caches resolved CDN URLs server-side.
- **Resource & process limits** — Maximum 3 concurrent downloads, 2 GB max file size (enforced on both `yt-dlp` and direct streams), 60 s metadata timeout, 15-minute job timeout, and full Windows process-tree termination (`taskkill /T /F`) plus temp-folder cleanup on cancel or app quit.

---

## Tech Stack

- **[Electron](https://www.electronjs.org/)** — Cross-platform desktop shell & IPC
- **[yt-dlp](https://github.com/yt-dlp/yt-dlp)** — Media metadata extraction and stream downloading
- **[FFmpeg](https://ffmpeg.org/)** (`ffmpeg-static`) — MP4 stream merging and MP3 transcoding
- **[electron-builder](https://www.electron.build/)** — Portable and NSIS Windows packaging

---

<p align="center">
  Made with love by <a href="https://github.com/imforxy"><strong>@imforxy</strong></a>.
</p>
