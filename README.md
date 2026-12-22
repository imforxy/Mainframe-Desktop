<p align="center">
  <img src="docs/icon.png" alt="Mainframe icon" width="88" height="88" />
</p>

<h1 align="center">Mainframe</h1>

<p align="center">
  A fast, private Windows desktop app for downloading media, converting files, compressing assets, trimming audio or video, and editing PDFs.
  <br />
  100% local on your machine. No accounts, no tracking, and no cloud uploads.
</p>

<p align="center">
  <strong>Official Website &amp; Downloads:</strong>
  <a href="https://getmainframe.vercel.app/">https://getmainframe.vercel.app/</a>
</p>

<p align="center">
  <strong>Version 2.1.0</strong> &middot; Windows x64 &middot; Electron 33 &middot; Pure HTML, CSS &amp; JS
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/preview-light.png" />
    <img src="docs/preview-dark.png" alt="Mainframe v2.1 Desktop App Preview" width="920" />
  </picture>
</p>

## What's New in v2.1

Mainframe v2.1 expands beyond downloading and converting with a brand new **Other** toolkit tab, instant clipboard file copying, and stronger security.

* **File Compressor:** Shrink videos, images, and audio locally using Light, Balanced, Strong, or exact **Target size (MB)** presets. Includes H.264 or H.265 codec choices, resolution caps (`1080p`, `720p`, `480p`), 30 fps cap, metadata removal, audio removal, batch folder support, and an interactive before and after image comparison slider.
* **Media Trimmer:** Cut video and audio precisely on a visual waveform timeline with Start/End markers and keyboard shortcuts (`Space`, `I`, `O`, arrow keys). Adjust volume live from a 24 dB cut up to a +18 dB boost with clipping protection, normalize loudness, add fade in/out, mute audio, or export as lossless cut (`MP4`, `MP3`, `WAV`, `M4A`).
* **PDF Toolkit:** Merge multiple PDFs in custom order, split or extract specific page ranges, rotate or delete individual pages with a visual page grid, and turn images into a PDF (`A4`, `Letter`, or fit to image).
* **Copy File to Clipboard:** Click **Copy file** (or **Copy all saved** for batches) right after any download, conversion, compression, trim, or PDF task to paste outputs straight into chats, documents, or folders.
* **UI Polish & Security Hardening:** Unified three tab navigation (`Downloader`, `Converter`, `Other`), live animated flow per tab, strict IPC origin checks, blocked execution of unsafe file types, and isolated sandboxed rendering.

<p align="center">
  <img src="docs/preview-toolkit.png" alt="Mainframe v2.1 Other Toolkit Preview" width="920" />
</p>

## Core Features

### Media Downloader
* **7 Platforms + Direct Links:** Paste links from **YouTube**, **X**, **Threads**, **Pinterest** (`pin.it`), **TikTok**, **Instagram**, **Facebook**, or direct image URLs with live platform detection.
* **Video, Audio & Pictures:** Save MP4 video (`4K`, `2K`, `1080p`, `720p`), MP3 audio (`320`, `192`, `128` kbps), or full resolution images (**Original**, **PNG**, **JPG**, **WEBP**) with duration, resolution, and size previews before saving.
* **Carousel & Gallery Picker:** Select individual items from multi photo or mixed photo/video posts and download up to 3 items in parallel.

### Universal File Converter
* **Single File or Batch Folders:** Drag and drop files or entire folders to convert locally with live progress and a clean parallel queue.
* **Broad Format Coverage:** Supports **Video & Audio** (`MP4`, `MKV`, `MOV`, `WEBM`, `GIF`, `MP3`, `WAV`, `FLAC`, `M4A`, `OGG`), **Images** (`PNG`, `JPG`, `WEBP`, `AVIF`, `ICO`, `BMP`, `SVG`, `TIFF` to `PDF` with `1920px`, `1280px`, and `800px` resize presets), **Documents** (`PDF`, `DOCX`, `Markdown`, `HTML`, `TXT`), and **Data & Sheets** (`XLSX`, `CSV`, `JSON`, `YAML`, `XML`, `HTML`, `PDF`).

<p align="center">
  <img src="docs/preview-converter.png" alt="Mainframe Universal Converter Preview" width="920" />
</p>

### Native Windows Experience
* **Custom Save Folder:** Choose any output directory (defaults to `Downloads`) with automatic filename deduplication.
* **Live Progress & Controls:** Native Windows taskbar progress bar, instant cancellation, session history, and light or dark themes matching your system preference.

## At a Glance

<table>
  <thead>
    <tr>
      <th>Tab</th>
      <th>Tools</th>
      <th>Key Formats &amp; Options</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Downloader</strong></td>
      <td>Video, Audio, Pictures &amp; Carousels</td>
      <td><code>MP4</code> (4K to 720p), <code>MP3</code> (320/192/128k), <code>Original</code>, <code>PNG</code>, <code>JPG</code>, <code>WEBP</code></td>
    </tr>
    <tr>
      <td><strong>Converter</strong></td>
      <td>Media, Images, Docs &amp; Data</td>
      <td><code>MP4</code>, <code>MKV</code>, <code>MOV</code>, <code>WEBM</code>, <code>GIF</code>, <code>MP3</code>, <code>WAV</code>, <code>FLAC</code>, <code>PNG</code>, <code>WEBP</code>, <code>AVIF</code>, <code>ICO</code>, <code>PDF</code>, <code>DOCX</code>, <code>XLSX</code>, <code>CSV</code>, <code>JSON</code>, <code>YAML</code>, <code>XML</code></td>
    </tr>
    <tr>
      <td><strong>Other</strong></td>
      <td>File Compressor, Media Trimmer &amp; PDF Toolkit</td>
      <td>Target MB compression, waveform trim + dB gain, PDF merge, split, rotate, remove &amp; images to PDF</td>
    </tr>
  </tbody>
</table>

## Download

Grab the ready to use Windows installer (`installer_mainframe.exe`) or standalone portable build (`portable_mainframe.exe`) directly from the website:

**https://getmainframe.vercel.app/**

> On first launch, Windows SmartScreen may show a warning for unsigned local builds. Click **More info** then **Run anyway** to open the app.

## Development & Building

Requires **Windows 10 / 11 (x64)** and **Node.js 20+**.

```bash
git clone https://github.com/imforxy/Mainframe-Desktop.git
cd Mainframe-Desktop
npm install
npm start
```

To package both Windows `.exe` builds into `dist/`:

```bash
npm run build
```

All required local binaries and runtime dependencies are staged automatically during install and build.

## Privacy & Architecture

Mainframe runs entirely on your device using **Electron**, pure **HTML / CSS / JavaScript**, and bundled local media and document engines. URL validation blocks private network targets (SSRF protection), the renderer stays isolated with strict Content Security Policy rules, and temporary job files are cleaned up automatically on completion, cancellation, or exit.

<p align="center">
  Made with love by <a href="https://github.com/imforxy"><strong>@imforxy</strong></a> &middot; <a href="https://getmainframe.vercel.app/">getmainframe.vercel.app</a>
</p>
