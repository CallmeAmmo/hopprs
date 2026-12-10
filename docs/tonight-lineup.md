# Tonight's Lineup

## Demo data and backend integration

`src/data/tonight-lineup.js` contains a reusable performance schema and illustrative, venue-tailored schedules for every current restaurant in the demo data. Artist names, times, stage and availability are product demonstration content; they are not confirmed bookings, venue inventory or verified events. A generic demonstration lineup also covers future campaign IDs until the backend provides approved event data. The schema accepts live DJ/music, Bollywood, EDM/electronic, dance floor, live band, acoustic, stand-up, special guest and other categories.

The UI derives `Live now`, `Up next` and `Completed` from each performance's start/end time in `Asia/Kolkata`. Overnight end times and variable programme windows are supported. The performance detail sheet offers a venue-details handoff rather than a reservation CTA. The Tonight section keeps its join-reservation action; direct booking remains on the Venue tab.

The backend does not currently expose a structured entertainment schedule. Production integration needs a venue-approved events feed with stable event IDs, title, performer display name, category/genre, timezone-aware start/end, stage/area, description, artwork and image rights/alt text, confirmation/published state, and any supported participation/reservation action. The client should use a venue-defined IANA timezone instead of assuming IST if future venues are outside India. Expired or unconfirmed events should be filtered or clearly marked by the approved event source.

## Image credits

These Unsplash images are local, cropped derivatives used as illustrative nightlife photography. They do not depict DJ Ron, DJ Alex, Afterhours Social or a verified HOPPRS event. Unsplash identifies each source as free to use under the Unsplash License.

| Local asset | Creator | Source |
|---|---|---|
| `public/assets/tonight-dj-bw.jpg` | Sammy Swae | [Unsplash](https://unsplash.com/photos/a-female-dj-performing-at-a-lively-nightclub-event-Bs0rmabLS1s) |
| `public/assets/tonight-dj-crowd.jpg` | Laszlo Barta | [Unsplash](https://unsplash.com/photos/dj-performing-for-a-crowd-in-a-nightclub-llBm7jW90Gg) |
| `public/assets/tonight-dance-floor.jpg` | Laszlo Barta | [Unsplash](https://unsplash.com/photos/people-dancing-in-a-dimly-lit-club-with-spotlights-vUq8dBUi6Kg) |
| `public/assets/tonight-live-band.jpg` | Griffin Wooldridge | [Unsplash](https://unsplash.com/photos/a-band-performs-on-stage-for-a-crowd-qBfNtxYdqX0) |
| `public/assets/tonight-acoustic.jpg` | Sasha Lerkhbaum | [Unsplash](https://unsplash.com/photos/person-playing-acoustic-guitar-on-stage-ytglo0A_fZ8) |
| `public/assets/tonight-afterhours.jpg` | Laszlo Barta | [Unsplash](https://unsplash.com/photos/crowd-dancing-in-a-dimly-lit-club-with-stage-lights-AfZx8-BBn-4) |
| `public/assets/tonight-dj-late.jpg` | Christian Agbede | [Unsplash](https://unsplash.com/photos/nightclub-dj-performing-under-purple-lights-WCdIQ190k5Q) |

## Design and interaction

The guest Tonight route presents the featured set, distinct image-led performance cards, a shared schedule axis where simultaneous events occupy the same time columns, and a mobile vertical chronology. Selecting a performance opens the existing guest detail sheet with artwork, timing, venue, genre, area and description. The lineup and detail sheet have no booking CTA; direct booking remains available from the Venue tab, with the existing join flow on Tonight.

The 21st.dev catalog was searched for editorial event/card references; no source was fetched and no free retrieval allowance was spent. The official shadcn registry was searched for its dialog primitive; the feature uses the existing custom guest sheet so focus handling and reservation behavior stay within the current application.
