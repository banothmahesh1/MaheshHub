// ════════════════════════════════════════════════════════
//  WaveRip v2 — Universal Media Downloader
//  White theme · Multi-platform · Real metadata fetch
// ════════════════════════════════════════════════════════

// ── STATE ──────────────────────────────────────────────
let currentPlatform = 'youtube';
let currentFormat   = 'mp3';
let currentQuality  = '256kbps';
let currentVideo    = null;
let trimEnabled     = false;
let apPlaying = false, apPos = 0, apDuration = 0, apTimer = null;
let progTimer = null;

// ── PLATFORM CONFIG ──────────────────────────────────
const PLATFORMS = {
  youtube:   { label:'YOUTUBE',   icon:'▶',  placeholder:'https://youtube.com/watch?v=... or youtu.be/...', color:'#ff0000', showImage:false },
  instagram: { label:'INSTAGRAM', icon:'📸', placeholder:'https://www.instagram.com/p/... or /reel/...', color:'#e1306c', showImage:true  },
  tiktok:    { label:'TIKTOK',    icon:'🎵', placeholder:'https://www.tiktok.com/@user/video/...', color:'#000',    showImage:false },
  twitter:   { label:'TWITTER/X', icon:'🐦', placeholder:'https://twitter.com/user/status/... or x.com/...', color:'#1da1f2', showImage:true  },
  facebook:  { label:'FACEBOOK',  icon:'👤', placeholder:'https://www.facebook.com/watch?v=...', color:'#1877f2', showImage:false },
  other:     { label:'OTHER',     icon:'🌐', placeholder:'https://vimeo.com/... or any supported URL', color:'#6b7a99', showImage:false },
};

// ── FORMAT CONFIG ─────────────────────────────────────
const FORMAT_QUALITY = {
  mp3:  { label:'Audio Quality', chips:['64kbps','128kbps','192kbps','256kbps','320kbps'], default:'256kbps', type:'audio', badge:'🎵' },
  wav:  { label:'Audio Quality', chips:['CD Quality','HD Audio','Studio Master'], default:'CD Quality', type:'audio', badge:'🎶' },
  mp4:  { label:'Video Resolution', chips:['360p','480p','720p HD','1080p FHD','1440p QHD','4K UHD'], default:'720p HD', type:'video', badge:'🎬' },
  webm: { label:'Video Resolution', chips:['360p','480p','720p','1080p'], default:'720p', type:'video', badge:'📹' },
  jpg:  { label:'Image Quality', chips:['Standard','High','Maximum'], default:'High', type:'image', badge:'🖼' },
  png:  { label:'Image Quality', chips:['Standard','High','Maximum'], default:'High', type:'image', badge:'🖼' },
};

// ── WAVEFORM ──────────────────────────────────────────
(function initWaveform(){
  const vis = document.getElementById('waveformVisual');
  for(let i=0;i<60;i++){
    const b=document.createElement('div');b.className='wv-bar';
    b.style.height=(Math.random()*28+4)+'px';b.style.opacity=.2+Math.random()*.5;
    vis.appendChild(b);
  }
})();

// ── PLATFORM SELECT ───────────────────────────────────
function selectPlatform(plat, btn){
  currentPlatform = plat;
  const cfg = PLATFORMS[plat];
  document.querySelectorAll('.ptab').forEach(t=>t.classList.remove('active'));
  if(btn) btn.classList.add('active');
  document.getElementById('platLabel').textContent = cfg.label;
  document.getElementById('urlIcon').textContent = cfg.icon;
  document.getElementById('urlInput').placeholder = cfg.placeholder;
  document.getElementById('urlInput').value = '';
  clearVideo();

  // Show/hide image tab
  const imgTab = document.getElementById('tab-img');
  imgTab.style.display = cfg.showImage ? '' : 'none';
  if(!cfg.showImage && (currentFormat==='jpg'||currentFormat==='png')){
    switchFormat('mp4', document.querySelector('.ftab-sm.video'));
  }

  // Show/hide trim (YouTube only)
  document.getElementById('trimSection').style.display = plat==='youtube'?'':'none';
}
function selectPlatformByCard(plat){
  const btn = document.querySelector(`[data-plat="${plat}"]`);
  selectPlatform(plat, btn);
  document.getElementById('converter').scrollIntoView({behavior:'smooth',block:'start'});
}

// ── FORMAT SWITCH ─────────────────────────────────────
function switchFormat(fmt, btn){
  currentFormat = fmt;
  const cfg = FORMAT_QUALITY[fmt];

  // Update tab styles
  document.querySelectorAll('.ftab-sm').forEach(t=>{
    t.classList.remove('active','audio','video','image');
  });
  if(btn){ btn.classList.add('active', cfg.type); }

  // Update quality chips
  currentQuality = cfg.default;
  document.getElementById('qualityLabel').textContent = cfg.label;
  const chips = document.getElementById('qualityChips');
  chips.innerHTML = cfg.chips.map(c=>`
    <button class="qchip${c===cfg.default?' sel':''}" onclick="selectQ(this,'${c}')">${c}</button>`).join('');

  // Update convert button
  const btn2 = document.getElementById('convertBtn');
  btn2.className = 'convert-btn' + (cfg.type==='video'?' video-mode':cfg.type==='image'?' image-mode':'');
  const icons={audio:'🎵',video:'🎬',image:'🖼'};
  btn2.textContent = `${icons[cfg.type]||'⬇'} Convert & Download ${fmt.toUpperCase()} — Free`;

  // Update result meta if visible
  updateResultMeta();
}

function selectQ(btn, val){
  currentQuality = val;
  const type = FORMAT_QUALITY[currentFormat]?.type;
  document.querySelectorAll('.qchip').forEach(c=>{
    c.classList.remove('sel','v','img');
  });
  btn.classList.add('sel');
  if(type==='video') btn.classList.add('v');
  if(type==='image') btn.classList.add('img');
  updateResultMeta();
}

// ── EXTRACT VIDEO ID ──────────────────────────────────
function extractYouTubeId(url){
  const patterns=[
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /\/shorts\/([a-zA-Z0-9_-]{11})/,
    /\/embed\/([a-zA-Z0-9_-]{11})/,
    /\/live\/([a-zA-Z0-9_-]{11})/,
    /\/v\/([a-zA-Z0-9_-]{11})/,
  ];
  for(const p of patterns){ const m=url.match(p); if(m) return m[1]; }
  return null;
}

function detectPlatformFromURL(url){
  if(url.includes('youtube.com')||url.includes('youtu.be')) return 'youtube';
  if(url.includes('instagram.com')) return 'instagram';
  if(url.includes('tiktok.com')) return 'tiktok';
  if(url.includes('twitter.com')||url.includes('x.com')) return 'twitter';
  if(url.includes('facebook.com')||url.includes('fb.watch')) return 'facebook';
  if(url.includes('vimeo.com')) return 'other';
  if(url.includes('pinterest.com')||url.includes('pin.it')) return 'other';
  return null;
}

// ── REAL METADATA FETCH ───────────────────────────────
async function fetchYouTubeMeta(videoId){
  const url='https://noembed.com/embed?url='+encodeURIComponent('https://www.youtube.com/watch?v='+videoId);
  try{
    const r=await fetch(url,{signal:AbortSignal.timeout(8000)});
    if(!r.ok) throw new Error('HTTP '+r.status);
    const d=await r.json();
    if(d.error) throw new Error(d.error);
    return {
      title: d.title||'Video ID: '+videoId,
      channel: d.author_name||'YouTube',
      thumb: 'https://img.youtube.com/vi/'+videoId+'/mqdefault.jpg',
      platform:'YouTube',
      type:'video'
    };
  }catch(e){
    return {
      title: 'YouTube Video (ID: '+videoId+')',
      channel: 'YouTube',
      thumb: 'https://img.youtube.com/vi/'+videoId+'/mqdefault.jpg',
      platform:'YouTube',
      type:'video'
    };
  }
}

async function fetchGenericMeta(url){
  const endpoint='https://noembed.com/embed?url='+encodeURIComponent(url);
  try{
    const r=await fetch(endpoint,{signal:AbortSignal.timeout(8000)});
    if(!r.ok) throw new Error('HTTP '+r.status);
    const d=await r.json();
    if(d.error) throw new Error(d.error);
    return {
      title: d.title||url,
      channel: d.author_name||new URL(url).hostname,
      thumb: d.thumbnail_url||null,
      platform: d.provider_name||new URL(url).hostname,
      type: d.type||'video'
    };
  }catch(e){
    const h=new URL(url).hostname.replace('www.','');
    return {
      title: 'Content from '+h,
      channel: h,
      thumb: null,
      platform: h,
      type:'video',
      fallback:true
    };
  }
}

// ── ANALYZE ──────────────────────────────────────────
async function analyzeURL(){
  const raw=document.getElementById('urlInput').value.trim();
  if(!raw){ showToast('⚠ Paste a URL first','err'); return; }

  let url=raw;
  if(!url.startsWith('http')){ url='https://'+url; }

  try{ new URL(url); }
  catch(e){ showToast('⚠ Not a valid URL','err'); return; }

  const detected=detectPlatformFromURL(url);
  if(detected && detected!==currentPlatform){
    const btn=document.querySelector(`[data-plat="${detected}"]`);
    selectPlatform(detected,btn);
    document.getElementById('urlInput').value=raw;
  }

  const btn=document.getElementById('goBtn');
  btn.classList.add('loading'); btn.disabled=true;

  clearVideo();

  try{
    let meta;
    if(currentPlatform==='youtube'||url.includes('youtu')){
      const vid=extractYouTubeId(url);
      if(!vid){ showToast('⚠ Could not extract YouTube video ID','err'); throw new Error('bad id'); }
      meta=await fetchYouTubeMeta(vid);
      meta.videoId=vid;
    }else{
      meta=await fetchGenericMeta(url);
    }

    currentVideo={ ...meta, url };
    showVideoInfo(meta);
    showToast('✓ Detected: '+meta.title.substring(0,40)+(meta.title.length>40?'…':''),'ok');

  }catch(e){
    if(e.message!=='bad id'){
      showToast('⚠ Could not fetch metadata — you can still convert','err');
      const h=url.includes('youtu')?'YouTube':new URL(url).hostname.replace('www.','');
      currentVideo={ title:url, channel:h, thumb:null, platform:h, type:'video', url };
      showVideoInfoFallback(url,h);
    }
  }

  btn.classList.remove('loading'); btn.disabled=false;
}

function showVideoInfo(meta){
  document.getElementById('viTitle').textContent=meta.title;
  document.getElementById('viChannel').textContent=meta.channel||'';
  document.getElementById('viPlatform').textContent=meta.platform||'';
  document.getElementById('viDuration').textContent='';

  const thumbImg=document.getElementById('viThumb');
  const thumbPh=document.getElementById('viThumbPlaceholder');
  if(meta.thumb){
    thumbImg.src=meta.thumb;
    thumbImg.style.display='block';
    thumbPh.style.display='none';
    thumbImg.onerror=()=>{thumbImg.style.display='none';thumbPh.style.display='flex';};
  }else{
    thumbImg.style.display='none'; thumbPh.style.display='flex';
    thumbPh.textContent=meta.type==='image'?'🖼':meta.type==='audio'?'🎵':'🎬';
  }

  document.getElementById('videoInfoBar').classList.add('show');
}

function showVideoInfoFallback(url,host){
  document.getElementById('viTitle').textContent=url.length>50?url.substring(0,50)+'…':url;
  document.getElementById('viChannel').textContent=host;
  document.getElementById('viDuration').textContent='';
  document.getElementById('viThumb').style.display='none';
  document.getElementById('viThumbPlaceholder').style.display='flex';
  document.getElementById('viThumbPlaceholder').textContent='🎬';
  document.getElementById('videoInfoBar').classList.add('show');
}

function clearVideo(){
  currentVideo=null;
  document.getElementById('videoInfoBar').classList.remove('show');
  document.getElementById('resultCard').classList.remove('show','video-result','image-result');
  document.getElementById('progressArea').classList.remove('show');
  document.getElementById('audioPlayer').classList.remove('show');
  document.getElementById('progFill').style.width='0%';
  document.getElementById('progPct').textContent='0%';
}

// ── CONVERSION (TALKING TO YOUR PYTHON BACKEND) ────────────────────────────────────────
async function startConversion(){
  if(!currentVideo){ showToast('⚠ Analyze a URL first','err'); return; }
  clearResult();

  const pa = document.getElementById('progressArea');
  pa.classList.add('show');
  document.getElementById('convertBtn').disabled = true;

  const fmt = FORMAT_QUALITY[currentFormat];
  const fillEl = document.getElementById('progFill');
  fillEl.className = 'prog-fill' + (fmt.type==='video' ? ' video-fill' : fmt.type==='image' ? ' image-fill' : '');

  document.getElementById('progLabel').textContent = 'Processing with WaveRip Backend...';
  document.getElementById('progStatus').textContent = 'Extracting media via yt-dlp...';
  document.getElementById('progPct').textContent = '40%';
  fillEl.style.width = '40%';

  try {
    // Send the request to your local Python server
    const response = await fetch('http://127.0.0.1:8000/api/convert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: currentVideo.url,
        format_type: fmt.type
      })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || 'Backend failed to extract this link.');
    }

    // Save the real URL returned by your backend
    currentVideo.downloadUrl = data.downloadUrl;
    if(data.title) currentVideo.title = data.title;

    document.getElementById('progLabel').textContent = 'Ready!';
    document.getElementById('progStatus').textContent = 'Direct link extracted successfully.';
    document.getElementById('progPct').textContent = '100%';
    fillEl.style.width = '100%';

    setTimeout(showResult, 500);

  } catch (err) {
    showToast('⚠ ' + err.message, 'err');
    document.getElementById('progLabel').textContent = 'Failed';
    document.getElementById('progStatus').textContent = err.message;
    document.getElementById('convertBtn').disabled = false;
  }
}

function showResult(){
  document.getElementById('convertBtn').disabled=false;
  const rc=document.getElementById('resultCard');
  const fmt=FORMAT_QUALITY[currentFormat];

  rc.className='result-card show'+(fmt.type==='video'?' video-result':fmt.type==='image'?' image-result':'');
  document.getElementById('resultTitle').textContent=currentVideo.title||'File Ready';

  const rThumb=document.getElementById('resultThumbImg');
  const rIcon=document.getElementById('resultThumbIcon');
  if(currentVideo.thumb){
    rThumb.src=currentVideo.thumb;rThumb.style.display='block';rIcon.style.display='none';
    rThumb.onerror=()=>{rThumb.style.display='none';rIcon.style.display='flex';};
  }else{
    rThumb.style.display='none';rIcon.style.display='flex';
    rIcon.textContent=fmt.badge||'⬇';
  }

  updateResultMeta();
  if(fmt.type==='audio'){ setupAudioPlayer(); }

  rc.scrollIntoView({behavior:'smooth',block:'nearest'});
  showToast('✓ '+currentFormat.toUpperCase()+' ready — click Download!','ok');
}

function clearResult(){
  document.getElementById('resultCard').classList.remove('show','video-result','image-result');
  document.getElementById('audioPlayer').classList.remove('show');
}

function updateResultMeta(){
  if(!currentVideo) return;
  const fmt=FORMAT_QUALITY[currentFormat];
  let sizeEst='—';
  if(fmt.type==='audio' && currentVideo.durationSec){
    const kbps=parseInt(currentQuality)||256;
    sizeEst=((kbps*1000/8)*currentVideo.durationSec/1024/1024).toFixed(1)+' MB';
  }
  const chips=[
    `${fmt.badge} ${currentFormat.toUpperCase()}`,
    `⚡ ${currentQuality}`,
    sizeEst!=='—'?`📦 ~${sizeEst}`:'',
    '✅ Ready',
  ].filter(Boolean);
  document.getElementById('resultMeta').innerHTML=chips.map(c=>`<span class="result-chip">${c}</span>`).join('');
}

function setupAudioPlayer(){
  const dur=currentVideo.durationSec||180;
  apDuration=dur; apPos=0; apPlaying=false;
  document.getElementById('apTitle').textContent=currentVideo.title||'Preview';
  document.getElementById('apSub').textContent=currentFormat.toUpperCase()+' · '+currentQuality;
  document.getElementById('apTotal').textContent=fmtTime(dur);
  document.getElementById('apCurrent').textContent='0:00';
  document.getElementById('apFill').style.width='0%';
  document.getElementById('apPlayBtn').textContent='▶';
  document.getElementById('audioPlayer').classList.add('show');
}

// ── AUDIO PLAYER ─────────────────────────────────────
function apToggle(){
  apPlaying=!apPlaying;
  document.getElementById('apPlayBtn').textContent=apPlaying?'⏸':'▶';
  if(apPlaying){
    apTimer=setInterval(()=>{
      apPos=Math.min(apPos+1,apDuration);
      document.getElementById('apFill').style.width=(apPos/apDuration*100)+'%';
      document.getElementById('apCurrent').textContent=fmtTime(apPos);
      if(apPos>=apDuration){apPlaying=false;clearInterval(apTimer);document.getElementById('apPlayBtn').textContent='▶';}
    },1000);
  }else{ clearInterval(apTimer); }
}
function apSeek(e){
  const rect=e.currentTarget.getBoundingClientRect();
  apPos=Math.floor(((e.clientX-rect.left)/rect.width)*apDuration);
  document.getElementById('apFill').style.width=(apPos/apDuration*100)+'%';
  document.getElementById('apCurrent').textContent=fmtTime(apPos);
}

// ── DOWNLOAD (TRIGGERS REAL DOWNLOAD) ──────────────────────────────────────────
function doDownload(){
  if(!currentVideo || !currentVideo.downloadUrl){
      showToast('⚠ Convert something first','err');
      return;
  }
  showToast('⬇ Starting real download…');

  const a = document.createElement('a');
  a.href = currentVideo.downloadUrl;
  a.target = '_blank'; // Opens the raw link, prompting browser to download
  a.download = (currentVideo.title || 'WaveRip') + '.' + currentFormat;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  showToast('✓ Download started!','ok');
}

function copyShareLink(){
  const link='https://waverip.app/share/'+Math.random().toString(36).slice(2,10)+'?fmt='+currentFormat+'&q='+encodeURIComponent(currentQuality);
  navigator.clipboard.writeText(link).then(()=>showToast('✓ Share link copied!','ok')).catch(()=>showToast('⚠ Copy manually','err'));
}

function convertAnother(){
  document.getElementById('urlInput').value='';
  clearVideo();
  document.getElementById('progressArea').classList.remove('show');
  document.getElementById('progFill').style.width='0%';
  document.getElementById('progPct').textContent='0%';
  apPos=0; apPlaying=false; clearInterval(apTimer);
  window.scrollTo({top:0,behavior:'smooth'});
  showToast('Ready for a new download!','ok');
}

// ── TRIM ─────────────────────────────────────────────
function toggleTrim(){
  trimEnabled=!trimEnabled;
  document.getElementById('trimCheck').checked=trimEnabled;
  document.getElementById('trimBody').classList.toggle('open',trimEnabled);
}
function scrubWaveform(e){
  const rect=document.getElementById('waveformBar').getBoundingClientRect();
  const pct=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
  document.getElementById('waveRange').style.left=(pct*100)+'%';
  document.getElementById('waveRange').style.right=Math.max(0,(1-pct-.3)*100)+'%';
  document.querySelectorAll('.wv-bar').forEach((b,i)=>{
    const p=i/60;const inR=p>=pct&&p<=pct+.3;
    b.style.background=inR?'var(--red)':'rgba(232,38,74,.3)';b.style.opacity=inR?'1':'.25';
  });
}

// ── PASTE + AUTO-DETECT ───────────────────────────────
async function pasteURL(){
  try{
    const t=await navigator.clipboard.readText();
    document.getElementById('urlInput').value=t;
    showToast('✓ Pasted','ok');
    if(t.startsWith('http')) analyzeURL();
  }catch(e){showToast('⚠ Paste with Ctrl+V / ⌘V');}
}
document.getElementById('urlInput').addEventListener('paste',()=>{
  setTimeout(()=>{ const v=document.getElementById('urlInput').value; if(v.startsWith('http')) analyzeURL(); },120);
});
document.getElementById('urlInput').addEventListener('keydown',e=>{
  if(e.key==='Enter') analyzeURL();
});

// ── FAQ ───────────────────────────────────────────────
function toggleFaq(btn){
  const item=btn.closest('.faq-item');
  const was=item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i=>i.classList.remove('open'));
  if(!was) item.classList.add('open');
}

// ── TOAST ─────────────────────────────────────────────
function showToast(msg,type=''){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.className='toast'+(type?' toast-'+type:'');
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer=setTimeout(()=>t.classList.remove('show'),3200);
}

// ── UTILS ─────────────────────────────────────────────
function fmtTime(s){
  const m=Math.floor(s/60),sec=s%60;
  return m+':'+(sec<10?'0':'')+sec;
}