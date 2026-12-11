import source from './campaigns.json' with { type: 'json' };

const campaignIds = Object.keys(source);

export const phases = {
  preview: ['Before event', '16:00', 'Make choosing and booking easier. No on-site prompts.'],
  arrival: ['Arrival', '18:15', 'Prioritize menu, package, seating and the next physical moment.'],
  wait: ['Settled in', '19:15', 'One short activity only if permitted, after the guest says they are settled.'],
  main: ['Main event', '23:55', 'Protect the physical event; hide acquisition prompts, offers and activity.'],
  wrap: ['Wrap-up', '00:10', 'Normal checkout and departure first. Eligible return benefit is optional.'],
  after: ['January', '12:00', 'Show recap or already-issued benefit; no new NYE sales or in-event offers.'],
};

const phaseTimes = {
  cafe: { arrival: '17:15', wait: '17:45', main: '19:00', wrap: '20:45' },
  pub: { arrival: '19:15', wait: '19:45', main: '20:30', wrap: '00:30' },
  community: { arrival: '17:15', wait: '17:40', main: '18:00', wrap: '20:50' },
  premium: { arrival: '20:30', wait: '20:45', main: '23:55', wrap: '00:20' },
  family: { arrival: '17:10', wait: '17:40', main: '19:00', wrap: '19:50' },
};

export const campaigns = campaignIds.map(id => {
  const item = source[id];
  return {
    id,
    menuKey:id,
    name: item.name,
    venue: item.venue,
    kind: item.kind,
    glyph: item.glyph,
    accent: item.accent,
    bg: item.bg,
    soft: item.soft,
    hero: item.hero,
    goal: item.goal,
    promise: item.promise,
    key: item.key,
    primaryItem: item.primaryItem,
    other: item.other,
    schedule: item.times,
    activity: item.activity,
    question: item.question,
    choices: item.choices,
    follow: item.follow,
    returnTitle: item.returnTitle,
    benefit: item.benefit,
    terms: item.terms,
    early: item.early,
    main: item.main,
    slug: item.venue.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    menuMode: 'native',
    bookingMode: id === 'cafe' ? 'walkin' : id === 'community' ? 'rsvp' : 'booking',
    bookingUrl: '',
    menuUrl: '',
    draft: {
      venue: item.venue,
      kind: item.kind,
      address: '',
      phone: '',
      mapUrl: '',
      title: item.headline,
      subtitle: item.sub,
      offerTitle: item.offer,
      offerCopy: item.offerCopy,
      packageTerms: item.package,
      menuMode: 'native',
      bookingMode: id === 'cafe' ? 'walkin' : id === 'community' ? 'rsvp' : 'booking',
      bookingUrl: '',
      menuUrl: '',
      times: item.times.map(row => [...row]),
      tonightPlacement: { feature: false, programme: false, experiences: true, featureCount: 1 },
      items: [{ ...item.primaryItem }, { ...item.other }],
      question: item.question,
      choices: [...item.choices],
      follow: item.follow,
      benefit: item.benefit,
      terms: item.terms,
      returnLimit: 100,
      offers: true,
      activityEnabled: true,
      returns: true,
      proof: false,
      asset: `/assets/${item.hero}.jpg`,
      itemImages: [`/assets/${item.primaryItem.photo}.jpg`, `/assets/${item.other.photo}.jpg`],
    },
    published: null,
    operations: { phase: 'arrival', paused: false, sold: false, rush: false, quota: false, signals: false, verified: false },
    events: [],
  };
});


const additionalVenues = [
  {id:'terrace', source:'pub', venue:'The Lantern Terrace', kind:'Rooftop dining', hero:'terrace', title:'Evenings above the city', subtitle:'Food, music and games under the lights.'},
  {id:'coast', source:'community', venue:'The Coastal Table', kind:'Coastal kitchen', hero:'coast', title:'A little closer to the coast', subtitle:'Gather around fresh flavours and shared moments.'},
  {id:'hearth', source:'family', venue:'The Hearth Social', kind:'Wood-fired kitchen', hero:'hearth', title:'Gather around the fire', subtitle:'Warm plates and good company for the table.'},
];
for (const venue of additionalVenues) {
  const template = campaigns.find(item=>item.id===venue.source);
  const copy = structuredClone(template);
  copy.id=venue.id;
  copy.menuKey=venue.source;
  copy.venue=venue.venue;
  copy.name=venue.venue;
  copy.kind=venue.kind;
  copy.hero=venue.hero;
  copy.slug=venue.venue.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
  copy.draft.venue=venue.venue;
  copy.draft.kind=venue.kind;
  copy.draft.title=venue.title;
  copy.draft.subtitle=venue.subtitle;
  copy.draft.asset='/assets/'+venue.hero+'.png';
  campaigns.push(copy);
  phaseTimes[venue.id]=phaseTimes[venue.source];
}

export const phaseTimesByCampaign = phaseTimes;
