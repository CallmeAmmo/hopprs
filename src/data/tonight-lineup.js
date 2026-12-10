// Illustrative programme only. This schedule is not supplied or verified by venue systems.
// The schema is venue-ready; connect its source to approved events API data when available.
export const performanceCategories = [
  'Live DJ', 'Live music', 'Bollywood', 'EDM / electronic', 'Dance floor',
  'Live band', 'Acoustic', 'Stand-up comedy', 'Special guest', 'Other',
];

export const demonstrationLineups = {
  cafe: [
    { id:'cafe-listening-hour', title:'The Listening Hour', performer:'The Listening Room', category:'Acoustic', genre:'Acoustic · easy listening', start:'19:00', end:'20:00', area:'Window Stage', image:'/assets/tonight-acoustic.jpg', imageAlt:'Illustrative acoustic performance in a small room', description:'A gentle live set alongside the last coffee and something sweet.' },
    { id:'cafe-evening-sessions', title:'Evening Sessions', performer:'House Trio', category:'Live music', genre:'Acoustic · soul', start:'20:00', end:'21:00', area:'Window Stage', image:'/assets/tonight-live-band.jpg', imageAlt:'Illustrative intimate live band performance', description:'A warm, close-up set to bring the café evening to a close.' },
  ],
  pub: [
    { id:'bollywood-beats', title:'Bollywood Beats', performer:'DJ Ron', category:'DJ set', genre:'Bollywood', start:'19:00', end:'20:00', area:'The Main Room', image:'/assets/tonight-dj-bw.jpg', imageAlt:'Illustrative club-goer dancing at a live music event', description:'Familiar hooks and new favourites to ease the room into the evening.', featured:false },
    { id:'edm-takeover', title:'EDM Takeover', performer:'DJ Alex', category:'DJ set', genre:'Electronic', start:'20:00', end:'22:00', area:'The Main Room', image:'/assets/tonight-dj-crowd.jpg', imageAlt:'Illustrative DJ performing for a crowd', description:'A high-energy electronic set as the room fills and the night gathers pace.', featured:true },
    { id:'dance-floor', title:'Dance Floor', performer:'Open Dance Floor', category:'Dance', genre:'Open format', start:'21:00', end:'23:00', area:'The Main Room', image:'/assets/tonight-dance-floor.jpg', imageAlt:'Illustrative crowd dancing under club lights', description:'The floor opens to everyone. Come for one track or stay a while.', featured:false },
    { id:'midnight-grooves', title:'Midnight Grooves', performer:'DJ Ron', category:'DJ set', genre:'House · disco edits', start:'22:00', end:'23:30', area:'The Main Room', image:'/assets/tonight-dj-late.jpg', imageAlt:'Illustrative DJ performing under atmospheric club lights', description:'A slower, warmer groove for the late-evening set.', featured:false },
    { id:'after-hours', title:'After Hours', performer:'Late Night Experience', category:'Late night', genre:'Open format', start:'23:30', end:'02:00', area:'The Main Room', image:'/assets/tonight-afterhours.jpg', imageAlt:'Illustrative dance floor with atmospheric stage lights', description:'Stay for the last set as the room moves into the early hours.', featured:false },
  ],
  community: [
    { id:'community-acoustic-table', title:'Acoustic Table Sessions', performer:'Common Ground Collective', category:'Acoustic', genre:'Folk · acoustic', start:'18:00', end:'19:00', area:'Garden Room', image:'/assets/tonight-acoustic.jpg', imageAlt:'Illustrative acoustic performance in a small room', description:'A relaxed live set before the hosted board-game tables begin.' },
    { id:'community-open-tables', title:'Open Tables', performer:'Community hosts', category:'Community', genre:'Board games · conversation', start:'19:00', end:'20:30', area:'The Long Table', image:'/assets/community.jpg', imageAlt:'Illustrative tabletop community gathering', description:'Drop into a hosted table and choose a physical game at your own pace.' },
  ],
  premium: [
    { id:'premium-live-pairing', title:'A Live Prelude', performer:'The House Trio', category:'Live music', genre:'Jazz · instrumental', start:'20:30', end:'21:30', area:'The Salon', image:'/assets/tonight-live-band.jpg', imageAlt:'Illustrative musicians on a warmly lit stage', description:'An understated live set alongside the opening courses.' },
    { id:'premium-midnight-toast', title:'Midnight Toast', performer:'The Ember Room ensemble', category:'Special experience', genre:'Live music · celebration', start:'23:30', end:'00:15', area:'The Dining Room', image:'/assets/gala.jpg', imageAlt:'Illustrative candlelit dining room', description:'A short, shared moment to welcome the new year.' },
  ],
  family: [
    { id:'family-acoustic-hour', title:'Early Evening Acoustics', performer:'The Garden Duo', category:'Acoustic', genre:'Acoustic · familiar favourites', start:'17:00', end:'18:00', area:'Garden Stage', image:'/assets/tonight-acoustic.jpg', imageAlt:'Illustrative acoustic performance in a small room', description:'A low-key live set while families settle in for an early dinner.' },
    { id:'family-early-countdown', title:'The Early Countdown', performer:'Garden Table hosts', category:'Family experience', genre:'A short shared toast', start:'19:00', end:'19:30', area:'Garden Room', image:'/assets/community.jpg', imageAlt:'Illustrative guests gathered around a table', description:'An early, brief celebration that leaves everyone free to head home on their own schedule.' },
  ],
  terrace: [
    { id:'terrace-golden-hour', title:'Golden Hour Set', performer:'DJ Mira', category:'Live DJ', genre:'Deep house · downtempo', start:'19:00', end:'20:30', area:'Open-air Deck', image:'/assets/tonight-dj-late.jpg', imageAlt:'Illustrative DJ set with atmospheric lighting', description:'A relaxed rooftop set as the city moves into evening.' },
    { id:'terrace-skyline-dance', title:'Skyline Dance Floor', performer:'Open dance floor', category:'Dance floor', genre:'Open format', start:'20:00', end:'22:00', area:'Open-air Deck', image:'/assets/tonight-dance-floor.jpg', imageAlt:'Illustrative guests dancing under club lights', description:'The deck opens for anyone ready to join the music.' },
  ],
  coast: [
    { id:'coast-live-session', title:'Coastal Live Session', performer:'The Tide Line', category:'Live band', genre:'Indie · coastal folk', start:'19:30', end:'21:00', area:'The Courtyard Stage', image:'/assets/tonight-live-band.jpg', imageAlt:'Illustrative live band performing on stage', description:'A live set inspired by long evenings and songs meant to be shared.' },
    { id:'coast-late-set', title:'After the Tide', performer:'DJ Nila', category:'Live DJ', genre:'House · global edits', start:'21:00', end:'23:00', area:'The Courtyard Stage', image:'/assets/tonight-dj-crowd.jpg', imageAlt:'Illustrative DJ performing for a crowd', description:'A gently rising set for anyone staying on after dinner.' },
  ],
  hearth: [
    { id:'hearth-acoustic', title:'Fireside Acoustics', performer:'The Hearth Duo', category:'Acoustic', genre:'Folk · acoustic', start:'18:30', end:'19:30', area:'By the Hearth', image:'/assets/tonight-acoustic.jpg', imageAlt:'Illustrative acoustic singer on a dark stage', description:'An intimate acoustic set beside the room’s warmest table.' },
    { id:'hearth-house-band', title:'Gather Round', performer:'The Hearth House Band', category:'Live band', genre:'Soul · familiar favourites', start:'19:30', end:'21:00', area:'By the Hearth', image:'/assets/tonight-live-band.jpg', imageAlt:'Illustrative small live band on stage', description:'A live set built for a shared dinner and an unhurried evening.' },
  ],
};

export function demonstrationLineupFor(venueId) {
  return demonstrationLineups[venueId] || [
    { id:`${venueId}-evening-live`, title:'Evening Live Session', performer:'HOPPRS demo artists', category:'Live music', genre:'Acoustic · easy listening', start:'19:00', end:'20:00', area:'Main Room', image:'/assets/tonight-acoustic.jpg', imageAlt:'Illustrative acoustic live music performance', description:'A sample live set for demonstration. The venue has not confirmed this programme.' },
    { id:`${venueId}-late-set`, title:'Late Set', performer:'HOPPRS demo artists', category:'Live DJ', genre:'Downtempo · open format', start:'20:00', end:'22:00', area:'Main Room', image:'/assets/tonight-dj-crowd.jpg', imageAlt:'Illustrative DJ performance with crowd', description:'A sample later set for demonstration. Confirm schedules and availability with the venue.' },
  ];
}

// Asset acknowledgements. Images are illustrative and do not depict the named demo performers or venue.
export const lineupImageCredits = [
  { file:'tonight-dj-bw.jpg', creator:'Sammy Swae', source:'https://unsplash.com/photos/a-female-dj-performing-at-a-lively-nightclub-event-Bs0rmabLS1s' },
  { file:'tonight-dj-crowd.jpg', creator:'Laszlo Barta', source:'https://unsplash.com/photos/dj-performing-for-a-crowd-in-a-nightclub-llBm7jW90Gg' },
  { file:'tonight-dance-floor.jpg', creator:'Laszlo Barta', source:'https://unsplash.com/photos/people-dancing-in-a-dimly-lit-club-with-spotlights-vUq8dBUi6Kg' },
  { file:'tonight-live-band.jpg', creator:'Griffin Wooldridge', source:'https://unsplash.com/photos/a-band-performs-on-stage-for-a-crowd-qBfNtxYdqX0' },
  { file:'tonight-acoustic.jpg', creator:'Sasha Lerkhbaum', source:'https://unsplash.com/photos/person-playing-acoustic-guitar-on-stage-ytglo0A_fZ8' },
  { file:'tonight-afterhours.jpg', creator:'Laszlo Barta', source:'https://unsplash.com/photos/crowd-dancing-in-a-dimly-lit-club-with-stage-lights-AfZx8-BBn-4' },
  { file:'tonight-dj-late.jpg', creator:'Christian Agbede', source:'https://unsplash.com/photos/nightclub-dj-performing-under-purple-lights-WCdIQ190k5Q' },
];
