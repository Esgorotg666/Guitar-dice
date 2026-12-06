// Central affiliate config for the Method Course "Try a pedal" section.
// No dedicated guitar-pedal Idea List was found on the Midnight Mechanix
// Amazon shop (https://www.amazon.com/shop/midnightmechanix lists auto-tool
// lists only). Until Jason provides the exact pedal-list URL, this points at
// the storefront with the required associate tag. Do not recommend specific
// pedal products that are not on his list.
export const AMAZON_TAG = 'jasonsauter-20';
export const AMAZON_PEDAL_LIST_URL = 'https://www.amazon.com/shop/midnightmechanix?tag=jasonsauter-20';
export const AMAZON_DISCLOSURE = 'As an Amazon Associate I earn from qualifying purchases.';

// Effect types only — not product names.
export const PEDALS = {
  'm1-1': {
    type: 'Clean boost',
    why: 'A clean boost lifts your sound without adding grit, so you can hear uneven strokes, buzzing, and leftover tension while you set up both hands.'
  },
  'm1-2': {
    type: 'Compressor',
    why: 'A compressor evens out quiet and loud notes, which makes it easier to lock your playing to the metronome and to hear the tab example clearly.'
  },
  'm1-3': {
    type: 'Compressor',
    why: 'A compressor keeps downstrokes and upstrokes at a similar volume, so weak upstrokes in the alternate-picking and 1-2-3-4 exercises are obvious.'
  },
  'm1-4': {
    type: 'Clean boost',
    why: 'A clean boost helps every scale tone speak as you move the patterns to a new key, without covering up missed notes with distortion.'
  },
  'm1-5': {
    type: 'Delay',
    why: 'A short-to-medium delay lets held notes bloom over the chord changes, which is exactly what the long-note listening exercise is for.'
  },
  'm1-6': {
    type: 'Clean boost',
    why: 'A clean boost keeps the review honest: if a scale or rhythm is sloppy, you will hear it instead of hiding it in overdrive.'
  },
  'm2-1': {
    type: 'Compressor',
    why: 'A compressor levels the weaker fingers in the 1-3-2-4 and 2-1-3-4 variations, so a missing pinky or ring finger stands out.'
  },
  'm2-2': {
    type: 'Clean boost',
    why: 'A clean boost helps the highest and lowest notes of the two-octave patterns speak evenly as you travel the full route.'
  },
  'm2-3': {
    type: 'Chorus',
    why: 'A chorus thickens overlapping groups of four so the sequence feels more like a moving chord than a dry scale run.'
  },
  'm2-4': {
    type: 'Chorus',
    why: 'A chorus makes major and minor thirds shimmer against each other, which trains your ear to hear the interval quality as you play.'
  },
  'm2-5': {
    type: 'Delay',
    why: 'A delay turns the rests in these rhythms into space you can hear. The echo should finish before the next attack, or the line will smear.'
  },
  'm2-6': {
    type: 'Overdrive',
    why: 'A mild overdrive gives the B♭ lick and your improvised lines some singing sustain, while still letting the pushed chord changes come through.'
  }
};
