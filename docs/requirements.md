# Noctra: website plan

**Status:** APPROVED on 17 December 2026. All pages built and tested. Waiting for your review.
**Last updated:** 17 December 2026

## 1. What we're building and why

Noctra is a made-up car-dealing platform. The site is a demo that shows potential clients the kind of animated 3D website its owner can build. It needs to impress in the first few seconds, then prove that the useful parts (search, filters, forms, saved cars) work too.

**Who it's for**

| Visitor | What they want |
|---|---|
| A potential client, such as a car dealer or agency | To judge the quality, and find out who built it |
| Someone trying the demo as a car buyer | To find a car, look at it closely, save it, try booking a test drive |
| Someone trying the demo as a seller | To try the sell-your-car form |

**It succeeds if**

- All seven home page scenes work on phone, tablet and desktop sizes.
- A visitor can get from the opening to the car list at any time with one click.
- Nobody thinks a booking or message was really sent.
- The speed and quality checks in section 7 pass.

## 2. Decisions you've made

| Topic | Decision |
|---|---|
| Name | Noctra. A quick search found no car company with this name. That is not a legal trademark check |
| Look | Sleek and confident: deep black, silver, warm amber accent |
| Cars | Premium mix: petrol, hybrid, diesel and electric |
| Audience | International: US dollars, miles, neutral English |
| Budget | $0. Anything paid needs your approval first |
| Main 3D car | "Car Concept" |
| Cars for sale | 12, one for each car in the Vinish set |
| Inside reveal | A glowing battery pack and motors, built by us |
| Listing pictures | Taken from our own 3D models, no stock photos |
| Sound | None |
| Forms | Check for mistakes, then say nothing was sent. Nothing typed is stored |
| Contact details | Obviously fake |
| Hosting | Cloudflare Pages free plan, set up at the end. Nothing is published without asking you |

## 3. Home page story

The opening plays by itself. After that, scrolling moves the story. Each scene has **one** main effect. All text is normal page text, so it stays sharp and readable.

| # | Scene | What happens | Draft text | On phones |
|---|---|---|---|---|
| 1 | Garage | Door rises, headlights switch on, car rolls out, then the name appears. About 3 seconds once the car has loaded. The door starts lifting while it loads | **Noctra.** Find the car you'll think about at night. | Same, with simpler shadows |
| 2 | Around the car | Scrolling moves the camera to three stops, each with one fact | 310 mi range · 3.9 s 0–60 mph · 5 min to book a test drive | Text sits below the car |
| 3 | Paint | Colour sweeps over the car, then the visitor can pick from five | Choose your colour. | Large, thumb-sized colour buttons |
| 4 | Inside | Doors open and the camera moves in to the seats and dashboard | Step inside. | Slightly wider view |
| 5 | Taken apart | Body lifts, wheels move out, battery and motors glow | See what moves you. | Fewer parts move |
| 6 | Drive-through | Cars drive past, each with its name and price, linked to its page | Ready when you are. | Three cars instead of four |
| 7 | Ending | Liquid-metal logo on a slow amber and black gradient | Your next car is here. **[Browse cars]** | Still gradient if the phone struggles |

Scene 2's facts describe an imaginary concept car and are labelled as a concept car.

**Improvements already agreed**

- A "Skip intro" button, and "Browse cars" always visible in the top bar.
- The chosen paint colour stays for the rest of the story.

**Scrolling rules**

- One strong flick moves the visitor to the next scene at most. Scrolling stays possible in both directions and is never frozen.
- Links, keyboard shortcuts and "Skip" may jump straight to a scene.

## 4. Pages and requirements

### Every page

- **R1** Top bar with Home, Cars, Sell, Saved (with a count), About and Contact. It becomes a menu on phones. On larger screens it folds into a logo and a Menu button once you scroll.
- **R2** No demo labels, at your request (17 December 2026). The footer says once that Noctra is a concept and its cars and prices are fictional.
- **R3** Footer with links to the cars and pages, the model credits, "Back to top" and "Built by Donvictory". The name becomes a link once you supply one.
- **R3a** Headings rise word by word, and a ring follows the mouse. Neither happens when someone has animations turned off; the ring never shows on touch screens.
- **R4** A Credits page naming both model creators, linking to the originals and licences, and stating what we changed.
- **R5** A friendly "page not found" screen.

### Cars

- **R6** Search by make or model.
- **R7** Filter by price, make, year, fuel and body type. Filters combine, and one button clears them all.
- **R8** Sort by price, year or mileage.
- **R9** Show the number of results. If there are none, say so and offer to clear the filters.
- **R10** Filters are kept in the page address, so Back and shared links work.

*Check:* choosing "Electric" shows exactly the electric cars. Opening one and pressing Back keeps the filter.

### Car details

- **R11** Picture first, with a "View in 3D" button that loads the 3D car only when asked. Visitors can turn it by dragging.
- **R12** Price, specifications, description, Save button and "Book a test drive".
- **R13** Booking form: name, email, preferred date and time. Past dates are refused.
- **R14** An unknown car address shows a clear message and a link to all cars.

### Sell your car

- **R15** Make, model, year, mileage, fuel, condition, asking price, name and email.
- **R16** Each mistake is explained next to its field in plain words, for example "Enter the year as four digits, like 2021". The first mistake is focused. Nothing already typed is lost.

### Saved cars

- **R17** Save and remove from the list, the details page and the saved page. Saved cars are still there after a reload.
- **R18** An empty list explains how to save a car. If the browser blocks storage, the site still works and says the list won't be kept.

### About

- **R19** Animated page with live 3D: a slow look around the car and how the car was made.
- **R20** A short "Want a site like this?" note with your link.

### Contact

- **R21** Placeholder contact details, labelled as such, and a form with name, email and message.

### All forms

- **R22** After a valid submission, show "All good, but nothing was sent". Nothing typed is sent or stored. This message must not look like a real confirmation.

## 5. Rules for the 3D

- **D1** The 3D never covers text or blocks a button.
- **D2** Movement is live 3D, not sequences of pictures.
- **D3** While loading, show a picture taken from the same 3D scene and angle. The live version takes over without a jump.
- **D4** Prepare 3D materials in the background before they are needed.
- **D5** If 3D is unavailable, fails or stops midway, show still pictures with all the text.
- **D6** If the visitor has animations turned off, show the still version with no automatic or scroll-driven movement.
- **D7** Stop drawing when the 3D is off screen. Run at most two live 3D areas at once, counting the logo and gradient.
- **D8** Remove Khronos logos and the number plate from the main car. Check the other 12 for marks on plates, screens and wheels.

## 6. 3D models

Both are licensed CC BY 4.0: client-facing and commercial use is allowed, **with visible credit** and a note of what was changed.

| Model | Creator | Checked in the files |
|---|---|---|
| [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) | Eric Chadwick, Darmstadt Graphics Group GmbH, based on a car by Unity Fan | 11.8 MB, about 213,000 triangles. Separate doors, bonnet, wheels and interior. No real engine, only a flat cover |
| [Realistic Cars set](https://vinish.dev/free-3d-models/realistic-cars) | vinish.dev | 12 cars, 3.2–5.0 MB, about 115,000–176,000 triangles each. Separate wheels. **Doors don't open** |

Originals stay in `assets-source/`, outside the public site.

## 7. Quality targets

| Area | Target |
|---|---|
| Smoothness | 60 frames a second on a laptop, at least 30 on a phone |
| Main car download | 2.5 MB or less on computers, 1.5 MB or less on phones |
| Each car for sale | 1 MB or less |
| Text and loading picture | Visible within 2.5 seconds on a simulated 4G phone |
| Keyboard | Everything usable without a mouse, with a visible focus outline |
| Readability | Text contrast of at least 4.5 to 1 |
| Browser errors | None |

Download sizes are goals until compression has been tried. If one would visibly harm the car, we'll show you the difference and ask.

**Testing:** a real browser at phone (390 px), tablet (820 px) and desktop (1440 px) sizes, plus animations off, 3D off, fast flicks, scrolling backwards and keyboard only. Screenshots are checked before anything is called finished. A real phone's speed can't be measured on this computer, so you'll need to try it on yours.

## 8. Made-up information for you to check

Everything here is invented. Make names get a web search before building, and any that match a real car company are replaced.

### Cars

| Car | Year | Body | Fuel | Miles | Price | 3D model |
|---|---|---|---|---|---|---|
| Aurel Meridian | 2024 | Sedan | Hybrid | 9,200 | $58,900 | Executive Sedan |
| Aurel Sovrane | 2025 | Sedan | Hybrid | 1,800 | $148,000 | Luxury Limousine |
| Aurel Lontano | 2024 | Coupe | Petrol | 6,400 | $124,000 | Grand Tourer |
| Veyst Kestra | 2023 | Sedan | Petrol | 14,700 | $52,400 | Sport Sedan |
| Veyst Arvo | 2023 | Coupe | Petrol | 11,300 | $96,500 | Rear-Engine Sports Coupe |
| Veyst Razien | 2025 | Coupe | Petrol | 900 | $214,000 | Mid-Engine Supercar |
| Haldrin Ridgeway | 2022 | SUV | Diesel | 27,500 | $64,500 | Boxy Off-Roader |
| Haldrin Fjella | 2024 | SUV | Hybrid | 8,100 | $79,900 | Luxury SUV |
| Corrow Bruno | 2021 | Coupe | Petrol | 31,600 | $43,800 | Muscle Coupe |
| Corrow Fizz | 2022 | Hatchback | Petrol | 22,400 | $31,200 | Hot Hatchback |
| Ohmaro Glide | 2025 | Sedan | Electric | 3,500 | $47,900 | Electric Fastback |
| Pipkin Dot | 2023 | Hatchback | Electric | 12,900 | $18,900 | Retro City Car, exhaust removed |

The drive-through shows the Glide, Fjella, Arvo and Dot. Phones leave out the Dot. The main concept car is called "Noctra One" and is not for sale.

### Specifications

Also invented. The descriptions are in `src/config/cars.ts`.

| Car | Colour | Power | 0 to 60 mph | Economy or range | Driven wheels | Seats |
|---|---|---|---|---|---|---|
| Aurel Meridian | Deep blue | 255 hp | 6.4 s | 48 mpg | Rear | 5 |
| Aurel Sovrane | Maroon and champagne | 480 hp | 4.9 s | 34 mpg | All four | 4 |
| Aurel Lontano | Maroon | 540 hp | 3.8 s | 24 mpg | Rear | 4 |
| Veyst Kestra | Slate grey | 375 hp | 4.4 s | 29 mpg | All four | 5 |
| Veyst Arvo | Forest green | 420 hp | 3.7 s | 26 mpg | Rear | 4 |
| Veyst Razien | Signal yellow | 690 hp | 2.9 s | 18 mpg | All four | 2 |
| Haldrin Ridgeway | Sand | 280 hp | 8.1 s | 27 mpg | All four | 5 |
| Haldrin Fjella | Pearl white | 390 hp | 5.3 s | 41 mpg | All four | 5 |
| Corrow Bruno | Orange with black stripes | 460 hp | 4.2 s | 20 mpg | Rear | 4 |
| Corrow Fizz | Bright red | 245 hp | 5.9 s | 36 mpg | Front | 5 |
| Ohmaro Glide | Teal | 340 hp | 4.8 s | 330 miles | All four | 5 |
| Pipkin Dot | Mint and cream | 95 hp | 8.9 s | 160 miles | Front | 4 |

### Contact details

- 100 Example Street, Example City
- +1 (555) 555-0100
- hello@example.com

There will be no invented reviews, awards, customer numbers or staff.

## 9. Not included

Real payments, accounts, sending email, a database, an admin area, finance calculators, live chat, sound, other languages and visitor tracking.

**Possible later:** comparing cars, a finance estimate, a light theme.

## 10. Proposed technology

| Part | Choice | Why |
|---|---|---|
| Base | React, TypeScript and Vite | Already in your folder |
| 3D | three.js 0.186 with React Three Fiber | Free. Avoids the version you saw crash |
| Scrolling and animation | GSAP with ScrollTrigger | Free, and one tool controls the whole story |
| Gradient | ShaderGradient 2.4.20 | You found it works with three.js 0.186 |
| Logo | Paper Shaders | Free liquid-metal effect, with a still logo behind it |
| Glass bar | Plain CSS | The glass library uses a still picture, so it would look wrong over moving 3D |

Version compatibility is checked before anything is installed.

## 11. Order of work

1. Check versions, compress the models, remove logos.
2. Home page text and still pictures, then the 3D car, then the scroll story, gradient, logo and glass.
3. Test the home page. **Stop and show you.**
4. Cars, Car details, Saved, Sell, About, Contact and Credits.
5. Full test and fixes. **Show you.**
6. README covering where to change text, prices, colours and timings.
7. Ask for the GitHub link, check for private information, commit. Publishing is a separate question.

## 12. Risks and open items

| Item | What we'll do |
|---|---|
| Older phones may struggle | Lighter models and effects, then still pictures if it stays slow |
| Compression may spoil the paint or shape | Compare before and after pictures |
| Drive-through loads several cars | Load light versions shortly before the scene |
| Battery pack is our own invention | Keep it stylised and don't present it as real engineering |
| **Open:** your link for the footer | Needed before publishing, not before building |
| **Open:** your phone model | Useful when you test the home page |
