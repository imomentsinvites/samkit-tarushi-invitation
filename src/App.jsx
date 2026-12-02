import React, { useCallback, useEffect, useRef, useState } from 'react';
import './styles.css';

const BASE = `${import.meta.env.BASE_URL}assets/`;
const RSVP_CONTACTS = [
  { name: 'Suresh Chand', number: '8285008113', wa: '918285008113' },
  { name: 'Saurabh Kumar', number: '9625573360', wa: '919625573360' },
];
const EVENTS = [
  { id: 'mehendi', title: 'Mehndi & Dhol', file: 'mehendi.mp4', date: '31 January 2027', time: '6:30 PM onwards', venue: 'Green Lounge, Pitampura' },
  { id: 'haldi', title: 'Hathbhara & Haldi', file: 'hathbhara-haldi.mp4', date: '1 February 2027', time: '11:00 AM', venue: 'Wyndham Garden – Poolside' },
  { id: 'sangeet', title: 'Sangeet', file: 'sangeet.mp4', date: '1 February 2027', time: '7:30 PM', venue: 'Wyndham Garden – Grand Jubilation' },
  { id: 'wedding', title: 'Wedding', file: 'wedding.mp4', date: '2 February 2027', time: '5:00 PM onwards', venue: 'Wyndham Garden & Antilia by Zion' },
];
const VENUES = [
  { name: 'Green Lounge', area: 'Pitampura', query: 'Green Lounge Pitampura Delhi' },
  { name: 'Wyndham Garden', area: 'Poolside & Grand Jubilation', query: 'Wyndham Garden Delhi' },
  { name: 'Antilia by Zion', area: 'Wedding venue', query: 'Antilia by Zion Delhi' },
];

function Preloader({ onReady }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const assets = [`${BASE}images/st-monogram.png`, `${BASE}entry-image.jpg`];
    const images = assets.map(src => new Promise(resolve => {
      const image = new Image(); image.onload = image.onerror = resolve; image.src = src;
    }));
    Promise.allSettled([...(document.fonts?.ready ? [document.fonts.ready] : []), ...images]).then(() => {
      if (cancelled) return;
      setProgress(100);
      setTimeout(() => !cancelled && onReady(), 250);
    });
    const fallback = setTimeout(() => { if (!cancelled) { setProgress(100); onReady(); } }, 5000);
    return () => { cancelled = true; clearTimeout(fallback); };
  }, [onReady]);
  return <div className="preloader"><div className="preloader-mark"><img src={`${BASE}images/st-monogram.png`} alt="ST monogram"/></div><p className="preloader-kicker">A WEDDING CELEBRATION</p><h1>Samkit <em>&</em> Tarushi</h1><p className="preloader-caption">A new chapter begins</p><div className="load-track"><span style={{width:`${progress}%`}}/></div><small>Preparing your invitation · {progress}%</small></div>;
}

function Envelope({ onOpen }) {
  return <section className="envelope-screen" onClick={onOpen} role="button" tabIndex={0}
    onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onOpen()}
    aria-label="Open wedding invitation" style={{backgroundImage:`url(${BASE}entry-image.jpg)`}}>
    <span className="envelope-hint">Tap anywhere to open</span>
  </section>;
}

function PetalFall() {
  return <div className="global-petals" aria-hidden="true">
    {Array.from({length:28},(_,i)=><i key={i} style={{
      '--left':`${(i*37)%100}%`,'--delay':`${-(i*1.13)%19}s`,
      '--duration':`${12+(i%7)*1.7}s`,'--size':`${6+(i%4)*2}px`,
      '--sway':`${(i%2?1:-1)*(24+(i%5)*10)}px`
    }}/>)}
  </div>;
}

function useViewportVideo(ref, { loopWhenVisible = true, eager = false } = {}) {
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let active = false;
    let userPaused = false;
    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.preload = eager ? 'auto' : 'metadata';
    const tryPlay = () => {
      if (!active || userPaused) return;
      if (video.ended && loopWhenVisible) video.currentTime = 0;
      if (!video.ended) video.play().catch(() => {});
    };
    const onPause = () => { if (active && !video.ended) userPaused = true; };
    const onPlay = () => { userPaused = false; };
    const onEnded = () => { if (active && loopWhenVisible) { video.currentTime = 0; video.play().catch(() => {}); } };
    video.addEventListener('pause', onPause);
    video.addEventListener('play', onPlay);
    video.addEventListener('ended', onEnded);
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      const visible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
      active = visible;
      if (visible) {
        userPaused = false;
        if (video.readyState === 0) video.load();
        tryPlay();
      } else {
        userPaused = false;
        video.pause();
      }
    }, {threshold:[0,0.15,0.35,0.6], rootMargin:'0px'});
    observer.observe(video);
    return () => {
      active = false; observer.disconnect();
      video.removeEventListener('pause', onPause);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('ended', onEnded);
      video.pause();
    };
  }, [ref, loopWhenVisible, eager]);
}

function VideoPanel({ src, title, className = '', id, missing = false }) {
  const ref = useRef(null);
  useViewportVideo(ref, {loopWhenVisible:true});
  return <div className={`video-panel ${className}`} id={id}>
    {missing ? <div className="video-missing"><span>✧</span><strong>{title}</strong><small>Celebration video will be added soon</small></div> :
      <video ref={ref} playsInline muted preload="metadata" poster={`${BASE}images/video-poster.svg`} aria-label={title || 'Wedding celebration video'}>
        <source src={src} type="video/mp4"/>
      </video>}
  </div>;
}

function OpeningVideo() {
  const ref = useRef(null);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
  }, []);
  return <section className="opening-stage" aria-label="Wedding invitation video">
    <video ref={ref} className="opening-fullscreen-video" src={`${BASE}opening-video.mp4`}
      poster={`${BASE}images/video-poster.svg`} playsInline muted autoPlay loop={false}
      preload="auto"/>
    {blocked && <button className="opening-play" onClick={() => ref.current?.play().then(()=>setBlocked(false)).catch(()=>{})}>Tap to play invitation</button>}
    <div className="opening-scroll" aria-hidden="true">SCROLL <span>⌄</span></div>
  </section>;
}

function ScratchCard({ kind, heading, subtitle, children, image, onRevealAgain }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef(null);
  const revealedRef = useRef(false);
  const [revealed,setRevealed] = useState(false);
  const [burst,setBurst] = useState(0);
  const paint = useCallback(() => {
    const canvas=canvasRef.current; if(!canvas) return;
    const rect=canvas.getBoundingClientRect(); if(!rect.width || !rect.height) return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr);
    const ctx=canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    const g=ctx.createLinearGradient(0,0,rect.width,rect.height);
    g.addColorStop(0,'#c9b29d');g.addColorStop(.48,'#eee2d0');g.addColorStop(1,'#b99d84');
    ctx.globalCompositeOperation='source-over';ctx.fillStyle=g;ctx.fillRect(0,0,rect.width,rect.height);
    for(let i=0;i<230;i++){ctx.fillStyle=`rgba(255,255,255,${Math.random()*.32})`;ctx.beginPath();ctx.arc(Math.random()*rect.width,Math.random()*rect.height,Math.random()*1.5,0,Math.PI*2);ctx.fill();}
    ctx.textAlign='center';ctx.fillStyle='#6e263a';ctx.font='italic 19px Georgia';ctx.fillText('A little surprise awaits',rect.width/2,rect.height/2-5);
    ctx.font='10px Marcellus, Georgia';ctx.fillText('SCRATCH TO REVEAL',rect.width/2,rect.height/2+22);
  },[]);
  useEffect(()=>{paint();const resize=()=>{if(!revealedRef.current)paint();};window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[paint]);
  const getPoint=e=>{const r=canvasRef.current.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  const scratch=e=>{
    if(!drawing.current||revealedRef.current)return;
    const p=getPoint(e),ctx=canvasRef.current.getContext('2d');
    ctx.globalCompositeOperation='destination-out';ctx.lineWidth=Math.max(34,canvasRef.current.clientWidth*.12);ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();if(last.current){ctx.moveTo(last.current.x,last.current.y);ctx.lineTo(p.x,p.y);}else{ctx.arc(p.x,p.y,ctx.lineWidth/2,0,Math.PI*2);}ctx.stroke();last.current=p;
    checkProgress();
  };
  const checkProgress=()=>{
    const canvas=canvasRef.current;if(!canvas||revealedRef.current)return;
    const ctx=canvas.getContext('2d'),data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let transparent=0,total=0;
    // Sample every fourth pixel for responsive mobile performance.
    for(let i=3;i<data.length;i+=16){total++;if(data[i]<32)transparent++;}
    if(transparent/total>=0.65)complete();
  };
  const complete=()=>{
    if(revealedRef.current)return;
    revealedRef.current=true;drawing.current=false;setRevealed(true);setBurst(v=>v+1);
  };
  const reset=()=>{revealedRef.current=false;drawing.current=false;last.current=null;setRevealed(false);setTimeout(paint,60);onRevealAgain?.();};
  return <section className={`scratch-section paper-section ${kind}-scratch`}>
    <p className="eyebrow">{kind==='date'?'A LITTLE SURPRISE AWAITS':'A GLIMPSE OF US'}</p>
    <h2>{heading}</h2>
    {subtitle&&<p className="scratch-subtitle">{subtitle}</p>}
    <div className={`scratch-frame ${revealed?'is-revealed':''} ${image?'photo-frame':'date-frame'}`}>
      <div className="scratch-underlay">{children}</div>
      {!revealed&&<canvas ref={canvasRef} onPointerDown={e=>{e.preventDefault();drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);scratch(e);}} onPointerMove={scratch} onPointerUp={()=>{drawing.current=false;last.current=null;}} onPointerCancel={()=>{drawing.current=false;last.current=null;}}/>}
      {revealed&&<div key={burst} className="celebration-burst" aria-hidden="true">{Array.from({length:48},(_,i)=><i key={i} style={{'--angle':`${i*7.5}deg`,'--distance':`${65+(i%6)*17}px`,'--delay':`${(i%8)*.025}s`}}>{i%3===0?'❀':i%3===1?'✿':'✧'}</i>)}</div>}
    </div>
    <p className="scratch-hint">{revealed?'The surprise is revealed!':'Scratch with your finger to reveal'}</p>
    {revealed&&<button className="reveal-again" onClick={reset}>↻ &nbsp; REVEAL AGAIN</button>}
  </section>;
}

function Countdown() {
  const target=new Date('2027-02-02T20:00:00+05:30').getTime();
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]);
  const diff=Math.max(0,target-now);
  const values=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60];
  return <section className="countdown-section paper-section" id="countdown"><p className="eyebrow">THE CELEBRATION BEGINS</p><h2>Counting Down to Forever</h2>
    <ScratchCard kind="date" heading="Save The Date" subtitle="Uncover the day we begin our forever.">
      <div className="date-reveal"><small>THE WEDDING DAY</small><strong>2 February 2027</strong><span>Samkit & Tarushi</span></div>
    </ScratchCard>
    <div className="date-plaque">31 January – 2 February 2027</div>
    <div className="countdown-grid">{values.map((v,i)=><div key={i}><strong>{String(v).padStart(2,'0')}</strong><span>{['DAYS','HOURS','MINUTES','SECONDS'][i]}</span></div>)}</div>
    {diff===0&&<p className="countdown-finished">Today, we begin forever.</p>}
  </section>;
}

function ParentsSection() {
  return <section className="parents-section" id="parents" aria-label="Parents' details video">
    <VideoPanel src={`${BASE}parents-details.mp4`} className="parents-video"/>
  </section>;
}

function VenueSection() {
  return <section className="venue-section" id="venues">
    <p className="eyebrow">FIND YOUR WAY TO THE CELEBRATIONS</p><h2>Our Celebration Venues</h2>
    <p className="venue-intro">We look forward to welcoming you.</p>
    <div className="venue-list">{VENUES.map(v=><article className="venue-card" key={v.name}>
      <span className="venue-pin">⌖</span><h3>{v.name}</h3><p>{v.area}</p>
      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.query)}`} target="_blank" rel="noreferrer">OPEN IN GOOGLE MAPS ↗</a>
    </article>)}</div>
  </section>;
}

function RSVP() {
  const [name,setName]=useState(''),[phone,setPhone]=useState(''),[guests,setGuests]=useState('1'),[attendance,setAttendance]=useState('Joyfully accepting'),[message,setMessage]=useState('');
  const [submitted,setSubmitted]=useState(false);
  const submit=e=>{
    e.preventDefault();
    const body=[`Wedding RSVP — Samkit & Tarushi`,`Name: ${name}`,`Phone: ${phone}`,`Guests: ${guests}`,`Attendance: ${attendance}`,`Message: ${message||'—'}`].join('\n');
    const urls=RSVP_CONTACTS.map(c=>`https://wa.me/${c.wa}?text=${encodeURIComponent(body)}`);
    // Open both requested contacts in separate tabs; browsers may restrict the second tab.
    window.open(urls[0],'_blank','noopener,noreferrer');
    setSubmitted(true);
    setTimeout(()=>{ const link=document.getElementById('secondary-rsvp-link'); if(link) link.href=urls[1]; },0);
  };
  return <section className="rsvp-section paper-section" id="rsvp"><p className="eyebrow">KINDLY RESPOND</p><h2>RSVP</h2><p className="rsvp-intro">Your presence will make our celebration complete.</p>
    <form onSubmit={submit} className="rsvp-form">
      <label>Your name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name" required maxLength={80}/></label>
      <label>Phone number<input type="tel" inputMode="numeric" pattern="[0-9+() -]{8,18}" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Your contact number" required/></label>
      <label>Number of guests<select value={guests} onChange={e=>setGuests(e.target.value)}>{Array.from({length:10},(_,i)=><option key={i+1} value={String(i+1)}>{i+1}</option>)}</select></label>
      <label>Will you be joining us?<select value={attendance} onChange={e=>setAttendance(e.target.value)}><option>Joyfully accepting</option><option>Regretfully declining</option><option>Yet to confirm</option></select></label>
      <label>A little message (optional)<textarea rows="3" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Send your wishes..."/></label>
      <button className="rsvp-submit" type="submit">SEND RSVP ON WHATSAPP</button>
    </form>
    {submitted&&<div className="rsvp-followup"><p>WhatsApp opened for Suresh Chand. You can also send this RSVP to Saurabh Kumar:</p><a id="secondary-rsvp-link" href={`https://wa.me/${RSVP_CONTACTS[1].wa}`} target="_blank" rel="noreferrer">MESSAGE SAURABH KUMAR ↗</a></div>}
    <div className="rsvp-contact"><p>For assistance</p>{RSVP_CONTACTS.map(c=><p key={c.number}>{c.name} · <a href={`tel:${c.number}`}>{c.number}</a></p>)}</div>
  </section>;
}

export default function App() {
  const [ready,setReady]=useState(false),[opened,setOpened]=useState(false),[musicOn,setMusicOn]=useState(false);
  const audioRef=useRef(null);
  const onReady=useCallback(()=>setReady(true),[]);
  const openInvitation=()=>{if(opened)return;setOpened(true);};
  const toggleMusic=async()=>{const audio=audioRef.current;if(!audio)return;if(musicOn){audio.pause();setMusicOn(false);}else{try{await audio.play();setMusicOn(true);}catch{setMusicOn(false);}}};
  return <main className="site-shell">
    <audio ref={audioRef} src={`${BASE}music/wedding-music.mp3`} loop preload="none"/>
    {!ready&&<Preloader onReady={onReady}/>}
    {ready&&!opened&&<Envelope onOpen={openInvitation}/>}
    {opened&&<>
      <PetalFall/>
      <button className={`music-control ${musicOn?'is-playing':''}`} onClick={toggleMusic} aria-label={musicOn?'Pause wedding music':'Play wedding music'}>{musicOn?'Ⅱ':'♫'}</button>
      <OpeningVideo/>
      <ParentsSection/>
      <Countdown/>
      <ScratchCard kind="photo" heading="Something to cherish" subtitle="Scratch to uncover a favourite moment.">
        <div className="couple-photo"><img src={`${BASE}images/couple-reveal.jpg`} alt="Samkit and Tarushi"/></div>
      </ScratchCard>
      <section className="events-section" id="events"><div className="section-heading"><p className="eyebrow">THE CELEBRATIONS</p><h2>Join Us For The Festivities</h2><span className="heading-flourish">✧　❀　✧</span></div>
        {EVENTS.map(event=><article className="event-block" key={event.id} aria-label={`${event.title} video`}>
          <VideoPanel src={`${BASE}events/${event.file}`} title={event.title} className="event-video" missing={event.id==='sangeet'}/>
        </article>)}
      </section>
      <VenueSection/>
      <RSVP/>
      <footer className="site-footer"><img src={`${BASE}images/st-monogram.png`} alt="ST monogram"/><p>With love & blessings</p><h2>Samkit <i>&</i> Tarushi</h2><small>31 JANUARY – 2 FEBRUARY 2027</small><div className="footer-compliments"><p>With best compliments</p><span>Lt. Smt Sangita & Suresh Chand Jain</span><span>Smt Kanta & Ashok Kumar Jain</span><span>Shweta & Sanjeev Jain</span><span>Isha & Ravi Jain</span><span>Rachna & Sanjeev Jain</span><span>Vanshika</span></div></footer>
    </>}
  </main>;
}
