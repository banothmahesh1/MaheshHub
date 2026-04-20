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
    """
    ydl_opts = {
        'format': 'bestaudio/best' if req.format_type == 'audio' else 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
        'noplaylist': True,
        'quiet': True,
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
                    direct_url = formats[-1].get('url')

            if not direct_url:
                raise Exception("Could not extract a direct media link.")

            return {
                "status": "success",
                "title": info.get('title', 'WaveRip Media'),
                "downloadUrl": direct_url,
                "thumbnail": info.get('thumbnail', '')
            }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))