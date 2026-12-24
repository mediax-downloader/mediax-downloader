import React, { useState } from 'react';
import { ArrowDownToLine, Link2, ShieldCheck, Zap, Smartphone, Instagram, Youtube, Facebook, Music2, Twitter, Camera, Image } from 'lucide-react';

const platforms = [
  { name: 'Instagram', detail: 'Reels · Photos · Videos', icon: Instagram },
  { name: 'Facebook', detail: 'Videos · Reels', icon: Facebook },
  { name: 'TikTok', detail: 'Videos', icon: Music2 },
  { name: 'YouTube', detail: 'Videos · Shorts', icon: Youtube },
  { name: 'Twitter / X', detail: 'Videos', icon: Twitter },
  { name: 'Snapchat', detail: 'Permitted public content', icon: Camera },
  { name: 'Pinterest', detail: 'Pins · Videos', icon: Image }
];

export default function App() {
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [platform, setPlatform] = useState('');
  async function checkLink(e) {
    e.preventDefault();

    if (!url.trim()) {
      setMediaUrl('');
      return setMessage('Please paste a link first.');
    }

    try {
      const response = await fetch(
        'http://localhost:4000/api/validate-link',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: url.trim() })
        }
      );

      const data = await response.json();
      setMessage(data.message || 'Link validation completed.');
      setPlatform(data.platform || 'Unknown platform');
    const isDirectMedia = /\.(mp4|webm|jpg|jpeg|png|gif|webp)(?:$|[?#])/i.test(url.trim());
setMediaUrl(data.ok && isDirectMedia ? url.trim() : '');
} catch {
      setMediaUrl('');
      setMessage('Backend connection failed. Please try again.');
    }
  }

  return <main>
    <nav className="nav"><a className="brand" href="#"><span className="brand-mark">M</span> Media<span>X</span></a><span className="nav-tag">SMART MEDIA TOOLS</span></nav>
    <section className="hero">
      <div className="pill"><span className="pulse"></span> SIMPLE · FAST · RESPONSIBLE</div>
      <h1>Save your media.<br/><em>Your way.</em></h1>
      <p className="sub">A clean place to access media you own or have permission to download.</p>
      <form className="download-box" onSubmit={checkLink}>
        <div className="input-row"><Link2 size={21}/><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="Paste a media link here..." aria-label="Media URL"/><button type="submit"><ArrowDownToLine size={18}/> Continue</button></div>
        <div className="box-foot"><span><ShieldCheck size={14}/> Privacy-conscious</span><span>Links are not stored</span></div>
      </form>
      {message && <p className="notice">{message}</p>}
      {platform && <p className="notice">Platform: {platform}</p>}
{mediaUrl && <a href={mediaUrl} download className="notice">⬇ Download Media</a>}     
 <div className="trust"><span><Zap size={16}/> Lightweight</span><span><Smartphone size={16}/> Mobile-first</span><span><ShieldCheck size={16}/> Permission-based</span></div>
    </section>
    <section className="platform-section"><div className="section-heading"><div><div className="eyebrow">SUPPORTED PLATFORMS</div><h2>One place. Multiple platforms.</h2></div><p>Support depends on each platform's terms and available official methods.</p></div>
      <div className="grid">{platforms.map(({name,detail,icon:Icon})=><article className="platform" key={name}><div className="platform-icon"><Icon size={22}/></div><div><h3>{name}</h3><p>{detail}</p></div><span className="arrow">↗</span></article>)}</div>
    </section>
    <footer><span className="brand small"><span className="brand-mark">M</span> Media<span>X</span></span><p>Only download content you own or are authorized to save. Respect copyright, privacy, and platform terms.</p><small>© 2026 MediaX Downloader · Starter version</small></footer>
  </main>
}
