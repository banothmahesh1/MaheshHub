from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import yt_dlp

app = FastAPI(title="WaveRip API Backend")

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConversionRequest(BaseModel):
    url: str
    format_type: str 

@app.get("/")
def read_root():
    return {"status": "WaveRip Backend is Online"}

@app.post("/api/convert")
def convert_media(req: ConversionRequest):
    """
    Extracts the direct media URL using yt-dlp.
    Ensures video downloads include audio.
    """
    if req.format_type == 'audio':
        format_spec = 'bestaudio/best'
    else:
        # For video: get best video + best audio and merge them
        format_spec = 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo[ext=mp4]+bestaudio/best[ext=mp4]/best'
    
    ydl_opts = {
        'format': format_spec,
        'noplaylist': True,
        'quiet': True,
        'no_warnings': True,
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Extract info without downloading to the server's hard drive
            info = ydl.extract_info(req.url, download=False)
            
            direct_url = info.get('url') 
            
            if not direct_url:
                # Sometimes the direct URL is hidden inside requested formats
                formats = info.get('formats', [])
                if formats:
                    # For video with audio, find the format with both
                    for fmt in reversed(formats):
                        if fmt.get('vcodec') != 'none' and fmt.get('acodec') != 'none':
                            direct_url = fmt.get('url')
                            break
                    if not direct_url:
                        direct_url = formats[-1].get('url')

            if not direct_url:
                raise Exception("Could not extract a direct media link.")

            return {
                "status": "success",
                "title": info.get('title', 'MaheshHub Media'),
                "downloadUrl": direct_url,
                "thumbnail": info.get('thumbnail', ''),
                "format": req.format_type,
            }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))