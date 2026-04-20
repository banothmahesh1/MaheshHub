# 🎵 MaheshHub - Universal Media Downloader

> **Download videos, audio, and images from 45+ platforms instantly. Free forever.**

## What is MaheshHub?

MaheshHub is a powerful, user-friendly media downloader that lets you extract videos, audio, and images from YouTube, Instagram, TikTok, Twitter/X, Facebook, and many more platforms. No sign-ups, no ads, no tracking.

### Why Choose MaheshHub?

✅ **Simple & Fast** - Download in seconds, no complications  
✅ **Multiple Formats** - MP3, MP4, WAV, WEBM, PNG, JPG  
✅ **High Quality** - Up to 320Kbps audio, 4K video  
✅ **Privacy First** - Your URLs stay private, no tracking  
✅ **No Installation** - Works in any browser, no software needed  
✅ **45+ Platforms** - YouTube, Instagram, TikTok, Twitter, and more  

---

## Getting Started

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/banothmahesh1/MaheshHub.git
   cd MaheshHub
   ```

2. **Set up the backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Run the backend server**
   ```bash
   python -m uvicorn main:app --reload
   ```
   Backend runs on: `http://127.0.0.1:8000`

4. **In a new terminal, start the frontend**
   ```bash
   cd frontend
   python -m http.server 3000
   ```
   Frontend runs on: `http://localhost:3000`

### Quick Start Commands

**One-by-one for easy setup:**

```powershell
# Terminal 1: Backend
cd backend
python -m uvicorn main:app --reload

# Terminal 2: Frontend (in new terminal)
cd frontend
python -m http.server 3000
```

Then open: **http://localhost:3000**

---

## How to Use

1. **Paste a URL** - Copy the link from YouTube, Instagram, TikTok, etc.
2. **Select Platform** - Choose the source (auto-detected)
3. **Pick Format** - Choose audio (MP3/WAV) or video (MP4/WEBM)
4. **Choose Quality** - Select your preferred quality (256Kbps, 320Kbps, etc.)
5. **Optional: Trim** - Cut out specific sections if needed
6. **Download** - Click Convert and your file is ready

---

## Features

### 📱 Multi-Platform Support
- YouTube & YouTube Shorts
- Instagram Reels & Posts
- TikTok Videos
- Twitter/X Videos & Images
- Facebook Videos & Reels
- Vimeo, Pinterest, Reddit, SoundCloud
- **45+ total platforms supported**

### 🎵 Audio Formats
- MP3 (64-320 Kbps)
- WAV (lossless)

### 🎬 Video Formats
- MP4 (H.264)
- WEBM (VP8/VP9)
- Resolutions: 360p to 4K UHD

### 🖼️ Image Downloads
- PNG (lossless)
- JPG (compressed)
- Full resolution preservation

### ✂️ Trim & Clip
- Cut specific sections from videos/audio
- Perfect for extracting choruses or highlights
- Simple start/end time controls

---

## Project Structure

```
MaheshHub/
├── backend/
│   ├── main.py              # FastAPI server
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── index.html           # Main webpage
│   ├── script.js            # Frontend logic
│   ├── style.css            # Styling
│   └── mahesh-logo.png      # Logo/branding
└── README.md                # This file
```

---

## Technology Stack

### Backend
- **FastAPI** - Modern, fast Python web framework
- **yt-dlp** - Powerful media extraction library
- **Uvicorn** - ASGI web server

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern responsive design
- **JavaScript** - Interactive user experience

---

## API Endpoints

### Health Check
```
GET /
```
Returns: `{"status": "WaveRip Backend is Online"}`

### Convert Media
```
POST /api/convert
Content-Type: application/json

{
  "url": "https://youtube.com/watch?v=...",
  "format_type": "audio" | "video"
}
```

### Interactive API Docs
Visit: `http://127.0.0.1:8000/docs`

---

## Troubleshooting

### "Video downloads without audio"
- ✅ Fixed in latest version
- Ensure you're running the latest code: `git pull`
- Restart the backend server

### "Download button not working"
- Check browser console for errors (F12)
- Ensure backend API is running on port 8000
- Check network tab to see API response

### "URL not recognized"
- Try a different format of the same URL
- Some platforms may require special handling
- Private/age-gated videos may not work

---

## Privacy & Security

🔒 **Your Privacy is Sacred**
- No URLs stored on our servers
- No analytics or tracking
- No cookies or user identification
- Downloaded files auto-delete after 2 hours

---

## Contributing

We welcome contributions! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

---

## License

This project is free forever. Use it, share it, modify it.

---

## Support

Have questions or issues? 
- Check the [FAQ section](http://localhost:3000#faq) in the app
- Review the API documentation
- Create an issue on GitHub

---

## Disclaimer

MaheshHub is for personal, non-commercial use only. Always respect copyright laws and platform terms of service. Download only content you have permission to download.

---

## What's New

**Latest Update:**
- ✅ Fixed video+audio extraction
- ✅ Improved format selection
- ✅ Better error handling
- ✅ MaheshHub branding

---

## Roadmap

🚀 **Coming Soon:**
- [ ] Batch downloads
- [ ] Download history
- [ ] Playlist support
- [ ] Advanced trimming UI
- [ ] Desktop app
- [ ] Mobile app

---

**Made with ❤️ by MaheshHub**

**Live at:** https://github.com/banothmahesh1/MaheshHub
