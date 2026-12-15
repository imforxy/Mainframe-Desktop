# Mainframe v2.0 — Update Notes

Mainframe **v2.0.0** expands the local media downloader beyond video-only links to support **X (Twitter)**, **Threads**, and **Pinterest** for **both videos and pictures** (including multi-photo posts, carousels, and direct image links), while keeping everything 100% local, fast, and zero-bloat with no extra external binaries required.

---

## What's New

### 1. New Supported Platforms (Video + Picture)
- **X (Twitter)** (`x.com`, `twitter.com`, `fxtwitter.com`, `vxtwitter.com`, `pbs.twimg.com`)
  - Downloads **single photos** at full original resolution (`name=orig`), **multi-photo posts (up to 4 images)**, **mixed photo + video posts**, **GIFs**, and **MP4 videos** (plus MP3 audio extraction via bundled FFmpeg).
  - Automatic fallback to `yt-dlp.exe` for Spaces, Broadcasts, and non-standard streams.
- **Threads** (`threads.net`, `threads.com`, including `/media` lightbox links)
  - Downloads **single pictures**, **videos (MP4 & MP3 extraction)**, **multi-item carousels** (photos and videos), and **quoted/reposted media**.
  - Parses Threads' deeply nested `ScheduledServerJS` JSON payloads directly in HTTP (~0.8–2s) matching the exact post shortcode (never grabbing unrelated replies or recommended posts), with `/embed` and an isolated offscreen Electron Chromium fallback for JS-hydrated posts.
- **Pinterest** (`pinterest.*`, regional domains, slug URLs, `pin.it`, `i.pinimg.com`)
  - Uses Pinterest's unauthenticated `PinResource` JSON endpoint (~0.5–1s) for exact pin metadata with zero related-pin interference.
  - Downloads **image pins** at full original resolution (`i.pinimg.com/originals/`), **video pins** (`videos.video_list` & `story_pin_data` MP4s + canonical URL `yt-dlp` fallback for HLS streams and embedded videos), and **multi-slide Idea/Story Pins**.
  - Automatically follows `pin.it` short links safely with SSRF host validation on every redirect.
- **Instagram Pictures & Carousels**
  - Video/Reels continue through `yt-dlp.exe`, and photo posts now automatically fall back to picture extraction instead of failing when no video stream exists.
- **Direct Image Links**
  - Paste direct `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, or `.avif` image URLs for instant download and optional format conversion.

---

### 2. Picture & Multi-Item Gallery Downloader
- **Single Picture Mode**
  - Displays picture thumbnail, original resolution (`W×H`), and file size before downloading.
  - Lets you save in **Original** format (untouched bytes) or convert locally on save to **PNG**, **JPG**, or **WEBP** using Mainframe's built-in image converter.
- **Gallery / Carousel Selection Mode**
  - Multi-image and mixed photo/video posts render a selectable thumbnail grid inside the result card.
  - Click individual items to include/exclude them, or use **Select all / Deselect all**.
  - Downloads up to 3 items concurrently with live combined progress, speed tracking, and Windows taskbar progress bar support.
- **Fast Direct Streaming Engine**
  - Direct MP4 videos and pictures stream straight through Node's `fetch` with real-time progress and instant cancellation, avoiding `yt-dlp` startup latency whenever direct media URLs are available.
  - Audio extraction (`MP3` at `320k`, `192k`, `128k`) works on direct videos via bundled `ffmpeg.exe`.

---

### 3. UI & Virtual Pipeline Animation Updates
- **Platform Strip (under search bar)**
  - Added **X**, **Threads**, and **Pinterest** badges with custom icons alongside **YouTube**, **TikTok**, **Instagram**, and **Facebook** (7 platforms total), with balanced responsive wrapping and live highlight as you type or paste a link.
- **Virtual Pipeline Animation (`Sources → Mainframe → Your device`)**
  - Added **X**, **Threads**, and **Pinterest** source nodes to the animated bottom pipeline so all 7 platforms sit cleanly on one row with no overlap.
  - Updated the SVG Bezier wire generator in `src/renderer/app.js` to calculate hub port fractions dynamically across all 7 nodes and pulse beams across every platform in sequence (or lock onto the detected platform when a link is pasted).
- **Updated Header & Status Indicators**
  - Window format badge updated from `MP4 · MP3` to `MP4 · MP3 · IMG`.
  - Updated search input placeholder and progress labels for picture downloads and conversions.
  - Added `referrerpolicy="no-referrer"` on media thumbnails so CDN previews from X, Threads, Pinterest, and Instagram load reliably.

---

### 4. Security & Reliability Fixes
- **SSRF-Safe Redirect Following**: Every HTTP redirect during social link resolution and streaming downloads is validated via `validateUrl` and `assertPublicHost` (`src/url.js`).
- **Server-Side Media URL Cache**: Resolved CDN URLs are cached in the main process (`resolvedCache` keyed by `resolveId`) rather than trusting raw media URLs from the renderer.
- **Instant-Download Event Queue**: Buffered early `job:progress` / `job:done` / `job:failed` IPC events in `src/renderer/app.js` so fast picture downloads never drop completion signals or leave the Save button stuck.
- **Picture Controls Visibility & Portrait Resolution**: Fixed `.control-row[hidden]` CSS specificity so video/audio controls stay cleanly hidden on picture downloads, and computed video quality tiers from the shorter edge so vertical `1080×1920` / `720×1280` videos display accurate `1080p` / `720p` labels.
- **Build Script Fix**: Removed a stray character at the end of `scripts/fetch-binaries.mjs` and bumped `package.json` to `2.0.0`.

---

## Summary of Changed & Added Files

| File | Description |
| --- | --- |
| `src/social.js` | New hybrid extractor for X, Threads, Pinterest, Instagram photos, and direct images, with SSRF-safe redirects and `HEAD` size probing. |
| `src/social-browser.js` | New isolated offscreen Electron `BrowserWindow` helper for JS-hydrated Threads/Instagram posts. |
| `src/main.js` | Unified `resolve` router, `resolvedCache`, direct streaming downloader for videos/pictures/galleries, FFmpeg MP3 extraction for direct videos, and optional on-the-fly image format conversion. |
| `src/ytdlp.js` | Added `mediaType: 'video'` and normalized platform source labels (`X`, `Pinterest`, etc.). |
| `src/url.js` | Updated validation message for both video and picture links. |
| `src/renderer/index.html` | Added X, Threads, and Pinterest to the top platform strip and bottom virtual animation; added picture format selector and gallery preview controls. |
| `src/renderer/styles.css` | Styled the 7-platform strip, 7-node virtual animation row, responsive breakpoints, and gallery thumbnail grid. |
| `src/renderer/app.js` | Added platform regexes, image/gallery result handling, dynamic 7-wire SVG pipeline port math and animation order, and picture progress labels. |
| `scripts/fetch-binaries.mjs` | Fixed trailing stray character bug so binary staging runs cleanly. |
| `package.json` | Bumped app version to `2.0.0`. |
| `Version2.md` | Release notes for Mainframe v2.0. |
