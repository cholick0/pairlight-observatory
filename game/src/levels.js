// Level catalogue for Pairlight Observatory.
// Coordinates live in panel space: every panel is 604 x 500 units, and the
// same scene function paints both panels. A difference entry says where the
// right-hand panel diverges from the left; `r` is the generous click radius.
export const PANEL_W = 604;
export const PANEL_H = 500;

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', place: 'Level 1 · the waking quay',
    time: 180, hints: 3,
    diffs: [
      { id: 'sail',    x: 150, y: 300, r: 40, label: 'the sail changed colour' },
      { id: 'flag',    x: 452, y: 96,  r: 36, label: 'the lighthouse flag vanished' },
      { id: 'gull',    x: 330, y: 128, r: 36, label: 'an extra gull appeared' },
      { id: 'buoy',    x: 520, y: 424, r: 36, label: 'the buoy moved' },
      { id: 'clock',   x: 86,  y: 176, r: 36, label: 'the harbour clock tells another time' },
      { id: 'crate',   x: 268, y: 438, r: 38, label: 'a fish crate went missing' },
      { id: 'lamp',    x: 392, y: 380, r: 36, label: 'the quay lamp is lit' },
      { id: 'stripe',  x: 210, y: 392, r: 38, label: 'the rowboat lost a stripe' },
    ],
  },
  {
    id: 'market', name: 'Market Lane', place: 'Level 2 · spice, cloth and bells',
    time: 180, hints: 3,
    diffs: [
      { id: 'awning',  x: 118, y: 208, r: 42, label: 'the awning stripes changed' },
      { id: 'price',   x: 300, y: 150, r: 36, label: 'the price board changed its number' },
      { id: 'cat',     x: 478, y: 430, r: 38, label: 'the market cat slipped away' },
      { id: 'lantern', x: 520, y: 118, r: 36, label: 'a lantern changed colour' },
      { id: 'apples',  x: 190, y: 372, r: 40, label: 'the apple pile shrank' },
      { id: 'bell',    x: 404, y: 258, r: 36, label: 'the shop bell moved' },
      { id: 'sign',    x: 74,  y: 96,  r: 38, label: 'the hanging sign lost a letter' },
      { id: 'rug',     x: 336, y: 446, r: 40, label: 'the rug pattern changed' },
      { id: 'bird',    x: 246, y: 84,  r: 34, label: 'a bird landed on the wire' },
    ],
  },
  {
    id: 'garden', name: 'Observatory Garden', place: 'Level 3 · brass, glass and moonflowers',
    time: 190, hints: 3,
    diffs: [
      { id: 'dome',    x: 300, y: 176, r: 44, label: 'the dome slit opened wider' },
      { id: 'scope',   x: 452, y: 210, r: 40, label: 'the telescope tilted' },
      { id: 'moon',    x: 96,  y: 82,  r: 36, label: 'the moon changed phase' },
      { id: 'flower',  x: 140, y: 420, r: 38, label: 'a moonflower bloomed' },
      { id: 'owl',     x: 516, y: 330, r: 36, label: 'the owl turned its head' },
      { id: 'path',    x: 300, y: 452, r: 40, label: 'a stepping stone is missing' },
      { id: 'star',    x: 404, y: 70,  r: 34, label: 'a bright star appeared' },
      { id: 'bench',   x: 210, y: 330, r: 40, label: 'the bench cushion changed colour' },
    ],
  },
  {
    id: 'train', name: 'Night Train Platform', place: 'Level 4 · steam and lamplight',
    time: 190, hints: 3,
    diffs: [
      { id: 'number',  x: 296, y: 276, r: 40, label: 'the carriage number changed' },
      { id: 'window',  x: 420, y: 232, r: 38, label: 'a carriage window went dark' },
      { id: 'clock',   x: 520, y: 104, r: 38, label: 'the station clock jumped' },
      { id: 'case',    x: 110, y: 428, r: 40, label: 'a suitcase appeared' },
      { id: 'signal',  x: 64,  y: 210, r: 36, label: 'the signal turned green' },
      { id: 'steam',   x: 150, y: 120, r: 42, label: 'the steam plume grew' },
      { id: 'poster',  x: 487, y: 416, r: 38, label: 'the poster changed its word' },
      { id: 'cat',     x: 340, y: 446, r: 36, label: 'the platform cat moved' },
      { id: 'lamp',    x: 300, y: 96,  r: 36, label: 'a platform lamp went out' },
    ],
  },
  {
    id: 'festival', name: 'Festival Rooftops', place: 'Level 5 · paper stars over the old town',
    time: 200, hints: 4,
    diffs: [
      { id: 'kite',    x: 470, y: 96,  r: 40, label: 'the kite changed colour' },
      { id: 'chimney', x: 120, y: 250, r: 38, label: 'smoke stopped curling' },
      { id: 'window',  x: 250, y: 350, r: 36, label: 'a window lit up' },
      { id: 'bunting', x: 170, y: 206, r: 42, label: 'a bunting flag changed' },
      { id: 'moon',    x: 80,  y: 74,  r: 36, label: 'the crescent flipped' },
      { id: 'sign',    x: 430, y: 400, r: 40, label: 'the bakery sign changed' },
      { id: 'cat',     x: 350, y: 272, r: 36, label: 'a rooftop cat appeared' },
      { id: 'balloon', x: 190, y: 120, r: 38, label: 'a balloon drifted away' },
      { id: 'door',    x: 520, y: 452, r: 38, label: 'the door changed colour' },
    ],
  },
];
