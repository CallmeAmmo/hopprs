import { useEffect, useState } from 'react';
import { ArrowUpRight, Clock3, MapPin, Music2 } from 'lucide-react';

function minutes(value) {
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
}

function localNightMinute(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(now);
  const hour = Number(parts.find(part => part.type === 'hour').value);
  const minute = Number(parts.find(part => part.type === 'minute').value);
  const value = hour * 60 + minute;
  return value < 240 ? value + 1440 : value;
}

function slotBounds(slot) {
  let start = minutes(slot.start);
  let end = minutes(slot.end);
  const originalStart = start;
  if (start < 240) start += 1440;
  if (end <= originalStart) end += 1440;
  else if (end < 240) end += 1440;
  return { start, end };
}

function nightStartMinute(slot) {
  const start = minutes(slot.start);
  return start < 240 ? start + 1440 : start;
}

function statusFor(slot, now) {
  const current = localNightMinute(now);
  const { start, end } = slotBounds(slot);
  if (current >= start && current < end) return 'live';
  if (current < start) return 'upcoming';
  return 'completed';
}

function statusLabel(status) {
  return status === 'live' ? 'Live now' : status === 'upcoming' ? 'Up next' : 'Completed';
}

function displayTime(value) {
  const [hours, mins] = value.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

function slotPosition(slot, origin, cells) {
  const { start, end } = slotBounds(slot);
  return `${Math.max(1, Math.floor((start - origin) / 30) + 1)} / ${Math.min(cells + 1, Math.ceil((end - origin) / 30) + 1)}`;
}

function absoluteTime(value) {
  const clock = ((value % 1440) + 1440) % 1440;
  return displayTime(`${Math.floor(clock / 60)}:${String(clock % 60).padStart(2,'0')}`);
}

function timelineWindow(slots) {
  const bounds = slots.map(slotBounds);
  const earliest = Math.min(...bounds.map(bound => bound.start));
  const latest = Math.max(...bounds.map(bound => bound.end));
  const origin = Math.floor(earliest / 60) * 60;
  const end = Math.ceil(latest / 60) * 60;
  return { origin, end, cells:Math.max(2,Math.ceil((end - origin) / 30)) };
}

function overlapsBetween(slots) {
  const overlaps = [];
  for (let i = 0; i < slots.length; i += 1) {
    for (let j = i + 1; j < slots.length; j += 1) {
      const first = slotBounds(slots[i]);
      const second = slotBounds(slots[j]);
      const start = Math.max(first.start, second.start);
      const end = Math.min(first.end, second.end);
      if (start < end) overlaps.push({ first:slots[i].title, second:slots[j].title, start:absoluteTime(start), end:absoluteTime(end) });
    }
  }
  return overlaps;
}

export default function TonightProgramme({ slots = [], venueImage, sample, venueName, placement = { feature:false, programme:false, experiences:true }, performances = [], onSelectPerformance }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!performances.length) return undefined;
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, [performances.length]);

  const sorted = [...performances].sort((a, b) => nightStartMinute(a) - nightStartMinute(b));
  const additions = sample ? [
    ['18:30', 'Welcome drinks', 'Settle in and explore the menu'],
    ['19:45', 'Table challenge', 'Join the games with your table'],
    ['22:00', 'Dessert moment', 'Discover a sweet finish'],
  ] : [];
  const venueProgramme = [...slots, ...additions].sort((a,b) => a[0].localeCompare(b[0]));
  if (!performances.length) {
    const usedPhotos = new Set();
    return <section className="tonight-programme"><header><h1>Tonight’s programme</h1><small>Venue time · IST</small></header>
      <ol>{venueProgramme.map(([time,title,detail],index) => {
        const image = /countdown|toast|gala/i.test(title) ? '/assets/gala.jpg' : /dessert|sweet|pastry|cake/i.test(title) ? '/assets/brownie.jpg' : /menu|dinner|seating/i.test(title) ? '/assets/flatbread.jpg' : /coffee|café/i.test(title) ? '/assets/cafe.jpg' : /board game|table challenge/i.test(title) ? '/assets/community.jpg' : /band/i.test(title) ? '/assets/pub.jpg' : venueImage;
        const showImage = image && !usedPhotos.has(image);
        if (showImage) usedPhotos.add(image);
        return <li key={`${time}-${index}`} className={showImage ? '' : 'programme-text-only'}>
          {showImage && <img src={image} alt="" loading="lazy" onError={event => { event.currentTarget.hidden = true; }} />}
          <div><time>{time}</time><h2>{title}</h2><p>{detail}</p></div>
        </li>;
      })}</ol>
    </section>;
  }
  const featured = sorted.find(slot => slot.featured) || sorted[0];
  const statusById = Object.fromEntries(sorted.map(slot => [slot.id, statusFor(slot, now)]));
  const timeline = timelineWindow(sorted);
  const timelineTicks = Array.from({ length:Math.floor((timeline.end - timeline.origin) / 60) + 1 }, (_, index) => timeline.origin + index * 60);
  const overlaps = overlapsBetween(sorted);

  return <div className="tonight-programme-page">
    <section className="tonight-experience" aria-labelledby="tonight-lineup-title">
      <header className="tonight-experience-heading">
        <div><span className="tonight-kicker">THE EVENING, IN GOOD COMPANY</span><h1 id="tonight-lineup-title">Tonight’s Lineup</h1><p>Music, movement and a room that comes alive as the night unfolds.</p></div>
        <span className="lineup-demo-note">Demonstration programme · not venue-confirmed</span>
      </header>

      {placement.feature && featured && <button className="lineup-feature" onClick={() => onSelectPerformance?.(featured)} aria-label={`Featured performance: ${featured.title}, ${featured.performer}, ${displayTime(featured.start)}`}>
        <img src={featured.image} alt={featured.imageAlt} onError={event => { event.currentTarget.src = venueImage || '/assets/pub.jpg'; }} />
        <span className="lineup-feature-shade" />
        <span className="lineup-feature-content">
          <span className="lineup-feature-top"><span>TONIGHT’S FEATURE</span><span className={`lineup-status status-${statusById[featured.id]}`}><i />{statusLabel(statusById[featured.id])}</span></span>
          <strong>{featured.title}</strong><span className="lineup-feature-performer">{featured.performer} <b>·</b> {featured.genre}</span>
          <span className="lineup-feature-bottom"><span><Clock3 size={15}/>{displayTime(featured.start)} – {displayTime(featured.end)}</span><span><MapPin size={15}/>{venueName} · {featured.area}</span><em>Explore performance <ArrowUpRight size={15}/></em></span>
        </span>
      </button>}

      {placement.programme && <><div className="lineup-section-head"><div><span className="tonight-kicker">THE FULL PROGRAMME</span><h2>The night unfolds</h2></div><span className="lineup-timezone">All times IST</span></div>
      <div className="lineup-cards" aria-label="Scheduled performances">
        {sorted.map((slot, index) => <button key={slot.id} className={`lineup-card lineup-card-${index % 4} lineup-category-${slot.category.toLowerCase().replace(/\W+/g, '-')}`} onClick={() => onSelectPerformance?.(slot)}>
          <span className="lineup-card-image"><img src={slot.image} alt={slot.imageAlt} loading={index > 1 ? 'lazy' : 'eager'} onError={event => { event.currentTarget.src = venueImage || '/assets/pub.jpg'; }} /><span>Illustrative image</span></span>
          <span className="lineup-card-copy"><span className="lineup-card-meta"><span>{slot.category}</span><span className={`lineup-status status-${statusById[slot.id]}`}><i />{statusLabel(statusById[slot.id])}</span></span><strong>{slot.title}</strong><span className="lineup-card-artist">{slot.performer}</span><span className="lineup-card-description">{slot.description}</span><span className="lineup-card-tags"><span>{slot.genre}</span><span>{displayTime(slot.start)} – {displayTime(slot.end)}</span></span><span className="lineup-card-area"><MapPin size={13}/>{venueName} · {slot.area}</span></span>
        </button>)}
      </div>

      <section className="lineup-timeline" aria-labelledby="lineup-timeline-title">
        <div className="lineup-section-head"><div><span className="tonight-kicker">ONE NIGHT · MANY MOMENTS</span><h2 id="lineup-timeline-title">Follow the music</h2></div><span className="lineup-timezone">{overlaps.length ? 'Overlapping sets shown together' : 'A clear running order'}</span></div>
        <div className="lineup-timeline-desktop" role="img" aria-label="Timeline showing simultaneous performances and their durations from 7 PM through 2 AM">
          <div className="timeline-axis" style={{ minWidth:`${Math.max(630,timeline.cells*45)}px`, gridTemplateColumns:`repeat(${timeline.cells},minmax(0,1fr))` }}>{timelineTicks.map((tick,index) => <span key={tick} style={{ gridColumn:`${Math.min(timeline.cells,index*2+1)}`, justifySelf:index===timelineTicks.length-1?'end':'start' }}>{absoluteTime(tick)}</span>)}</div>
          {sorted.map(slot => <div className="timeline-row" key={slot.id}>
            <span className="timeline-label"><b>{displayTime(slot.start)}</b><small>{slot.title}</small></span>
            <div className="timeline-track" style={{ gridTemplateColumns:`repeat(${timeline.cells},minmax(0,1fr))`, minWidth:`${Math.max(630,timeline.cells*45)}px` }}><i className="timeline-grid" style={{ background:`repeating-linear-gradient(90deg,transparent 0 calc(100% / ${timeline.cells} - 1px),#e4ded3 calc(100% / ${timeline.cells} - 1px) calc(100% / ${timeline.cells}))` }}/>
              <span className={`timeline-bar timeline-${slot.category.toLowerCase().replace(/\W+/g, '-')}`} style={{ gridColumn:slotPosition(slot,timeline.origin,timeline.cells) }}><Music2 size={13}/><b>{slot.title}</b><small>{slot.performer}</small><em>{statusLabel(statusById[slot.id])}</em></span>
            </div>
          </div>)}
        </div>
        <ol className="lineup-timeline-mobile">{sorted.map(slot => <li key={slot.id} className={`timeline-mobile-item status-mobile-${statusById[slot.id]}`}>
          <div className="timeline-mobile-time"><time>{displayTime(slot.start)}</time><span /></div>
          <button className="timeline-mobile-card" onClick={() => onSelectPerformance?.(slot)}><img src={slot.image} alt="" loading="lazy" onError={event => { event.currentTarget.src = venueImage || '/assets/pub.jpg'; }}/><span><b>{slot.title}</b><small>{slot.performer} · {slot.genre}</small><small>{displayTime(slot.start)} – {displayTime(slot.end)} · {slot.area}</small><em>{statusLabel(statusById[slot.id])}</em></span></button>
        </li>)}</ol>
        {overlaps.map(overlap=><p className="lineup-overlap-note" key={`${overlap.first}-${overlap.second}`}><span /> {overlap.first} and {overlap.second} overlap from {overlap.start} to {overlap.end}.</p>)}
      </section>
      </>}{placement.programme && <p className="lineup-demo-disclaimer">Sample schedule for product demonstration. Performers, timings, stage and availability must be confirmed by the venue before publishing.</p>}
    </section>

    {placement.experiences && <section className="tonight-programme">
      <header><div><span className="tonight-kicker">VENUE EXPERIENCES</span><h2>{sorted.length ? 'More happening tonight' : 'Tonight’s programme'}</h2></div><small>Venue time · IST</small></header>
      <ol>{venueProgramme.map(([time,title,detail],index) => {
        const image = /countdown|toast|gala/i.test(title) ? '/assets/gala.jpg' : /dessert|sweet|pastry|cake/i.test(title) ? '/assets/brownie.jpg' : /menu|dinner|seating/i.test(title) ? '/assets/flatbread.jpg' : /coffee|café/i.test(title) ? '/assets/cafe.jpg' : /board game|table challenge/i.test(title) ? '/assets/community.jpg' : /band/i.test(title) ? '/assets/tonight-live-band.jpg' : venueImage;
        return <li key={`${time}-${index}`}>
          {image && <img src={image} alt="" loading="lazy" onError={event => { event.currentTarget.hidden = true; }} />}
          <div><time>{time}</time><h3>{title}</h3><p>{detail}</p></div>
        </li>;
      })}</ol>
      {sample && <p className="venue-programme-demo">Venue experience examples · demonstration content</p>}
    </section>}
  </div>;
}
