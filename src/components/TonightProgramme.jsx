function photoFor(title, venueImage) {
  if (/countdown|toast|gala/i.test(title)) return '/assets/gala.jpg';
  if (/menu|kitchen|dinner|seating/i.test(title)) return '/assets/flatbread.jpg';
  if (/coffee|café/i.test(title)) return '/assets/cafe.jpg';
  if (/board game/i.test(title)) return '/assets/community.jpg';
  if (/band/i.test(title)) return '/assets/pub.jpg';
  return venueImage || '/assets/community.jpg';
}

export default function TonightProgramme({slots, venueImage, sample}) {
  const additions = sample ? [
    ['18:30', 'Welcome drinks', 'Settle in and explore the menu'],
    ['19:45', 'Table challenge', 'Join the games with your table'],
    ['22:00', 'Dessert moment', 'Discover a sweet finish']
  ] : [];
  const programme = [...slots, ...additions].sort((a,b)=>a[0].localeCompare(b[0]));
  return <section className="tonight-programme"><header><h1>Tonight’s programme</h1><small>Venue time · IST</small></header>
    <ol>{programme.map(([time,title,detail],index)=><li key={time+'-'+index}>
      <img src={photoFor(title,venueImage)} alt="" loading="lazy"/>
      <div><time>{time}</time><h2>{title}</h2><p>{detail}</p></div>
    </li>)}</ol>
  </section>;
}
