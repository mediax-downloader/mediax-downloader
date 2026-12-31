import React, { useState } from 'react';
import { ArrowDownToLine, Link2, ShieldCheck, Zap, Smartphone, Instagram, Facebook, Twitter, Image } from 'lucide-react';

const platforms = [
{ name: 'Instagram', detail: 'Reels · Stories · Videos', icon: Instagram },
  { name: 'Facebook', detail: 'Videos · Reels', icon: Facebook },
  { name: 'Twitter / X', detail: 'Videos', icon: Twitter },
  { name: 'Pinterest', detail: 'Pins · Videos', icon: Image }
];

// Same domain list as the server's validateUrl
const themeDomains = {
  'instagram.com': ['instagram', 'Instagram'],
  'facebook.com': ['facebook', 'Facebook'],
  'fb.watch': ['facebook', 'Facebook'],
  'pinterest.com': ['pinterest', 'Pinterest'],
  'pin.it': ['pinterest', 'Pinterest'],
  'twitter.com': ['x', 'X'],
  'x.com': ['x', 'X'],
};
function themeFor(value) {
  try {
    const { protocol, hostname } = new URL(value.trim());
    if (protocol !== 'http:' && protocol !== 'https:') return null;
    const host = hostname.toLowerCase().replace(/^www\./, '');
    const found = Object.entries(themeDomains).find(([d]) => host === d || host.endsWith('.' + d));
    return found ? found[1] : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [platform, setPlatform] = useState('');
  const [guide, setGuide] = useState(null);
  const [quality, setQuality] = useState('best');
const [progress, setProgress] = useState(0);
const [downloading, setDownloading] = useState(false);
const [downloadSpeed, setDownloadSpeed] = useState('');
const theme = themeFor(url);
async function checkLink(e) {
  e.preventDefault();

  if (!url.trim()) {
    setMediaUrl('');
    return setMessage('Please paste a link first.');
  }

  setMessage('Starting download...');
  setProgress(0);
  setDownloading(true);
  setMediaUrl('');

  try {
const response = await fetch(`${import.meta.env.VITE_API_URL}/api/download`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url.trim(), quality })
    });

    const data = await response.json();

    setPlatform(data.platform || '');

    if (!data.ok) {
      setMessage(data.message || 'Download failed.');
      setDownloading(false);
      return;
    }

    const id = data.id;
    setMessage('Downloading...');

    while (true) {
      await new Promise(resolve => setTimeout(resolve, 500));

      const progressResponse = await fetch(
`${import.meta.env.VITE_API_URL}/api/progress/${id}`
      );

      const progressData = await progressResponse.json();

      if (!progressData.ok) {
        throw new Error('Progress check failed.');
      }

      setProgress(progressData.percent || 0);
      setDownloadSpeed(progressData.speed || '0 B/s');

      if (progressData.done) {
        if (progressData.error) {
          throw new Error(progressData.error);
        }

        setProgress(100);
setMediaUrl(
  `${import.meta.env.VITE_API_URL}/api/downloads/${encodeURIComponent(progressData.filename)}`
);
        setMessage('Download completed successfully.');
        setDownloading(false);
        break;
      }
    }

  } catch (error) {
    setMessage(error.message || 'Backend connection failed. Please try again.');
    setDownloading(false);
  }
}
  return <main data-platform={theme?.[0]}>
    <nav className="nav"><a className="brand" href="#"><span className="brand-mark">M</span> Media<span>X</span></a><a href="/mediax.apk" download="MediaX.apk" style={{padding:'9px 16px',borderRadius:10,background:'linear-gradient(120deg,#8555f6,#3979f6)',color:'#fff',fontWeight:700,fontSize:12,textDecoration:'none'}}>⬇ Get App</a></nav>
    <section className="hero">
      <div className="pill"><span className="pulse"></span> SIMPLE · FAST · RESPONSIBLE</div>
      <h1>Save your media.<br/><em>Your way.</em></h1>
      <p className="sub">A clean place to access media you own or have permission to download.</p>
      <form className="download-box" onSubmit={checkLink}>
        <div className="input-row"><Link2 size={21}/><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="Paste a media link here..." aria-label="Media URL"/><button type="submit"><ArrowDownToLine size={18}/> Continue</button></div>
        <div className="quality-row">
          <label htmlFor="quality">Video Quality</label>
          <select id="quality" value={quality} onChange={e => setQuality(e.target.value)}>
            <option value="best">Best Available</option>
            <option value="360">360p</option>
            <option value="480">480p</option>
            <option value="720">720p</option>
            <option value="1080">1080p</option>
          </select>
        </div>
        <div className="box-foot"><span><ShieldCheck size={14}/> Privacy-conscious</span><span>Links are not stored</span></div>
      </form>
      {message && <p className="notice">{message}</p>}
      {theme && <p className="notice platform-badge">Platform: {theme[1]}</p>}
{mediaUrl && <a href={mediaUrl} download className="notice media-link">⬇ Download Media</a>}     
 <div className="trust"><span><Zap size={16}/> Lightweight</span><span><Smartphone size={16}/> Mobile-first</span><span><ShieldCheck size={16}/> Permission-based</span></div>
    </section>
    <section className="platform-section"><div className="section-heading"><div><div className="eyebrow">SUPPORTED PLATFORMS</div><h2>One place. Multiple platforms.</h2></div><p>Support depends on each platform's terms and available official methods.</p></div>
      <div className="grid">{platforms.map(({name,detail,icon:Icon})=><React.Fragment key={name}><article className="platform"><div className="platform-icon"><Icon size={22}/></div><div><h3>{name}</h3><p>{detail}</p></div><span className="arrow">↗</span></article><img src={`/guide-${name.split(' ')[0].toLowerCase()}.jpg`} alt={`${name} download steps`} loading="lazy" style={{gridColumn:'1 / -1',width:'100%',borderRadius:10,marginBottom:14}}/></React.Fragment>)}</div>
    </section>
    <footer><span className="brand small"><span className="brand-mark">M</span> Media<span>X</span></span><p>Only download content you own or are authorized to save. Respect copyright, privacy, and platform terms.</p><small>© 2026 MediaX Downloader · Starter version</small></footer>
  </main>
}
