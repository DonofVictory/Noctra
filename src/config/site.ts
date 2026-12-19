// ---------------------------------------------------------------------------
// WORDS AND BRAND. Change the site's text here.
// ---------------------------------------------------------------------------
export const site = {
  name: 'Noctra',

  /** Add your link and your name in the footer becomes clickable, with a button on the About page. */
  builder: { name: 'Donvictory', url: '' },
}

export const home = {
  garage: {
    title: 'Noctra',
    text: 'Find the car you’ll think about at night.',
    /** Shown while the car loads. */
    opening: 'Opening the garage',
  },
  // Made-up facts about an imaginary concept car.
  around: {
    title: 'Walk around it.',
    facts: [
      { value: '310 miles', text: 'on a full charge, so a weekend away needs no planning.' },
      { value: '3.9 seconds', text: 'from standing still to 60 mph.' },
      { value: '5 minutes', text: 'to book a test drive, start to finish.' },
    ],
    note: 'Noctra One is a concept car. Figures are design targets.',
  },
  paint: {
    title: 'Choose your colour.',
    text: 'Your pick stays with the car for the rest of the page.',
  },
  inside: {
    title: 'Step inside.',
    text: 'Three seats, with the driver in the middle.',
    secondTitle: 'Take the wheel.',
    secondText: 'One screen, two handles and a clear view of the road.',
  },
  apart: {
    title: 'See what moves you.',
    text: 'A flat battery under the floor, and a motor at each end.',
    note: 'An illustration, not a real engineering design.',
  },
  drive: { title: 'Ready when you are.' },
  ending: {
    title: 'Your next car is here.',
    text: 'Twelve cars to explore. Walk around any of them, right here.',
    button: 'Browse cars',
  },
}

export const sell = {
  title: 'Sell your car',
  text: 'Tell us about the car. If something looks wrong, the form says what to fix, right next to it.',
}

// Made up on purpose. None of these reach anyone.
export const contact = {
  title: 'Contact',
  text: 'These are placeholder details, so messages don’t reach anyone yet.',
  address: '100 Example Street, Example City',
  phone: '+1 (555) 555-0100',
  email: 'hello@example.com',
}

export const about = {
  title: 'A showroom that only exists here.',
  text: 'Noctra is a concept for a car website where you can walk around the car before you visit.',
  steps: [
    { title: 'It starts as lines.', text: 'Every car is a web of small triangles. The original of this one had about 213,000.', picture: 'wire', alt: 'The car drawn in thin amber lines' },
    { title: 'Then it gets a shape.', text: 'We joined its many small parts and trimmed detail nobody would notice. The file went from 11.8 MB to 1.7 MB, so it opens sooner.', picture: 'clay', alt: 'The car as a plain grey model' },
    { title: 'Light makes it a car.', text: 'Paint, glass and leather react to a virtual studio while you watch. It’s drawn live on your device, not played as a video.', picture: 'final', alt: 'The finished car with paint, glass and leather' },
  ],
  realTitle: 'What works today',
  real: [
    ['Working', 'The live 3D, the search and filters, the form checks and the saved list.'],
    ['Fictional', 'The cars, makes, prices, specifications and address.'],
    ['Not connected', 'Payments, accounts and messages. The forms check your answers and then stop.'],
  ],
  pitchTitle: 'Want a site like this?',
  pitch: 'The same approach works for one special car or a whole stock list.',
}

// The licences require this page. Keep the names, links and lists of changes.
export const credits = {
  intro: 'The cars on this site started as free 3D models by other people. Thank you to both creators.',
  models: [
    {
      title: 'Car Concept',
      by: 'By Eric Chadwick, Darmstadt Graphics Group GmbH, based on a car by Unity Fan. Used as “Noctra One” on the home and About pages.',
      source: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept',
      licence: 'https://creativecommons.org/licenses/by/4.0/',
      licenceName: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
      changes: 'logos removed, number plate and dashboard replaced, glass simplified, front wheels straightened, parts joined, detail reduced and colours changed. The battery and motors are our own addition.',
    },
    {
      title: 'Realistic Cars',
      by: 'By vinish.dev. Used for the 12 cars for sale.',
      source: 'https://vinish.dev/free-3d-models/realistic-cars',
      licence: 'https://creativecommons.org/licenses/by/4.0/',
      licenceName: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
      changes: 'surface pictures and number plate text removed, parts joined, detail reduced, and the exhaust removed from the small retro car. The car pictures on this site were taken from these changed models.',
    },
  ],
  rest: 'The Noctra name, logo, garage, battery, motors and words were made for this site. The creators above haven’t endorsed it.',
}

export const footer = {
  line: 'Find the car you’ll think about at night.',
  columns: [
    { title: 'Cars', links: [['All cars', '/cars'], ['Electric', '/cars?fuel=Electric'], ['SUVs', '/cars?body=SUV'], ['Under $50,000', '/cars?price=50000'], ['Saved cars', '/saved']] },
    { title: 'Noctra', links: [['About', '/about'], ['Sell your car', '/sell'], ['Contact', '/contact'], ['3D model credits', '/credits']] },
  ],
  /** Keeps the site honest: people can't really buy these cars. */
  small: 'Noctra is a concept showroom. Cars and prices are fictional.',
}
