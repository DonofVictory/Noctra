// ---------------------------------------------------------------------------
// CARS FOR SALE. Every car, make, price and mileage here is made up.
// ---------------------------------------------------------------------------
export type Fuel = 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric'
export type Body = 'Sedan' | 'Coupe' | 'SUV' | 'Hatchback'
export interface Car {
  slug: string
  make: string
  model: string
  year: number
  body: Body
  fuel: Fuel
  miles: number
  price: number
  colour: string
  /** Horsepower. */
  power: number
  /** Seconds from 0 to 60 mph. */
  sixty: number
  /** Range for electric cars, economy for the others. */
  goes: string
  drive: 'Front' | 'Rear' | 'All four'
  seats: number
  about: string
  /** File name in public/models, without the ending. */
  file: string
}

export const cars: Car[] = [
  { slug: 'aurel-meridian', make: 'Aurel', model: 'Meridian', year: 2024, body: 'Sedan', fuel: 'Hybrid', miles: 9200, price: 58900, file: 'executive-sedan',
    colour: 'Deep blue', power: 255, sixty: 6.4, goes: '48 mpg', drive: 'Rear', seats: 5,
    about: 'A calm four-door that runs on electricity through town and leaves the engine for the open road. Wood trim, a quiet cabin and a boot big enough for a long weekend.' },
  { slug: 'aurel-sovrane', make: 'Aurel', model: 'Sovrane', year: 2025, body: 'Sedan', fuel: 'Hybrid', miles: 1800, price: 148000, file: 'luxury-limousine',
    colour: 'Maroon and champagne', power: 480, sixty: 4.9, goes: '34 mpg', drive: 'All four', seats: 4,
    about: 'Built around the back seats. Two people travel in cream leather while the long wheelbase smooths out the road beneath them.' },
  { slug: 'aurel-lontano', make: 'Aurel', model: 'Lontano', year: 2024, body: 'Coupe', fuel: 'Petrol', miles: 6400, price: 124000, file: 'grand-tourer',
    colour: 'Maroon', power: 540, sixty: 3.8, goes: '24 mpg', drive: 'Rear', seats: 4,
    about: 'Long nose, low roof and a twelve-hour drive it would rather not end. Fast when you ask, easy when you don’t.' },
  { slug: 'veyst-kestra', make: 'Veyst', model: 'Kestra', year: 2023, body: 'Sedan', fuel: 'Petrol', miles: 14700, price: 52400, file: 'sport-sedan',
    colour: 'Slate grey', power: 375, sixty: 4.4, goes: '29 mpg', drive: 'All four', seats: 5,
    about: 'A family sedan on weekdays with red sports seats for the weekend. Firm, quick and still comfortable on a school run.' },
  { slug: 'veyst-arvo', make: 'Veyst', model: 'Arvo', year: 2023, body: 'Coupe', fuel: 'Petrol', miles: 11300, price: 96500, file: 'rear-engine-sports-coupe',
    colour: 'Forest green', power: 420, sixty: 3.7, goes: '26 mpg', drive: 'Rear', seats: 4,
    about: 'The engine sits behind you, the road sits right in front. Tan leather inside, with yellow brakes behind the wheels.' },
  { slug: 'veyst-razien', make: 'Veyst', model: 'Razien', year: 2025, body: 'Coupe', fuel: 'Petrol', miles: 900, price: 214000, file: 'mid-engine-supercar',
    colour: 'Signal yellow', power: 690, sixty: 2.9, goes: '18 mpg', drive: 'All four', seats: 2,
    about: 'Two seats, a carbon fibre body kit and the engine in the middle. It has covered 900 miles and is ready for the next one.' },
  { slug: 'haldrin-ridgeway', make: 'Haldrin', model: 'Ridgeway', year: 2022, body: 'SUV', fuel: 'Diesel', miles: 27500, price: 64500, file: 'boxy-off-roader',
    colour: 'Sand', power: 280, sixty: 8.1, goes: '27 mpg', drive: 'All four', seats: 5,
    about: 'Square, tall and happy to get muddy. The tyres are chunky, the view is commanding and the tan seats wipe clean.' },
  { slug: 'haldrin-fjella', make: 'Haldrin', model: 'Fjella', year: 2024, body: 'SUV', fuel: 'Hybrid', miles: 8100, price: 79900, file: 'luxury-suv',
    colour: 'Pearl white', power: 390, sixty: 5.3, goes: '41 mpg', drive: 'All four', seats: 5,
    about: 'Room for five and all their bags, with electric help to keep fuel stops rare. The cream cabin stays bright on dark mornings.' },
  { slug: 'corrow-bruno', make: 'Corrow', model: 'Bruno', year: 2021, body: 'Coupe', fuel: 'Petrol', miles: 31600, price: 43800, file: 'muscle-coupe',
    colour: 'Orange with black stripes', power: 460, sixty: 4.2, goes: '20 mpg', drive: 'Rear', seats: 4,
    about: 'Wide shoulders and a big engine up front. It’s loud, simple and honest about what it’s for.' },
  { slug: 'corrow-fizz', make: 'Corrow', model: 'Fizz', year: 2022, body: 'Hatchback', fuel: 'Petrol', miles: 22400, price: 31200, file: 'hot-hatchback',
    colour: 'Bright red', power: 245, sixty: 5.9, goes: '36 mpg', drive: 'Front', seats: 5,
    about: 'Small enough for any parking space, quick enough to make you take the long way. Look inside for the checked seats.' },
  { slug: 'ohmaro-glide', make: 'Ohmaro', model: 'Glide', year: 2025, body: 'Sedan', fuel: 'Electric', miles: 3500, price: 47900, file: 'electric-fastback',
    colour: 'Teal', power: 340, sixty: 4.8, goes: '330 miles', drive: 'All four', seats: 5,
    about: 'A long, smooth roofline and a full day’s driving on one charge. Wood and cream leather keep the cabin warm and simple.' },
  { slug: 'pipkin-dot', make: 'Pipkin', model: 'Dot', year: 2023, body: 'Hatchback', fuel: 'Electric', miles: 12900, price: 18900, file: 'retro-city-car',
    colour: 'Mint and cream', power: 95, sixty: 8.9, goes: '160 miles', drive: 'Front', seats: 4,
    about: 'A cheerful little city car with a retro face. It slips through traffic, parks anywhere and charges overnight.' },
]

/** Home page drive-through, in order. Phones leave out the last one. */
export const driveThrough = ['ohmaro-glide', 'haldrin-fjella', 'veyst-arvo', 'pipkin-dot'].map(
  (slug) => cars.find((c) => c.slug === slug)!,
)

export const carName = (c: Car) => `${c.make} ${c.model}`
export const formatPrice = (n: number) => `$${n.toLocaleString('en-US')}`
export const formatMiles = (n: number) => `${n.toLocaleString('en-US')} miles`
/** The pictures are taken from the 3D cars by `npm run pictures`. */
export const carPicture = (c: Car, angle = 'front') => `${import.meta.env.BASE_URL}cars/${c.file}-${angle}.webp`
