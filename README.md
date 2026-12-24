# Anything But Metric

A phone app that tells you how far away something is, in Popsicles. Or pennies, llamas, garden gnomes, blue whales…

It also measures weight, height, volume, time and speed ("a loaded semi truck weighs 259 llamas").

It is a plain web app with no build step and no dependencies. Open it in a phone browser and use **Add to Home Screen** to install it.

## Run it

```sh
npm start     # http://localhost:8080
npm test
```

## Put it on your phone

Location only works over HTTPS, so host the folder somewhere: in GitHub, **Settings → Pages → Deploy from a branch**, root folder. Any static host works too.

## Add your own objects

Add a line to `js/data.js`: icon, singular, plural, size (metres, kilograms, litres, seconds or metres per second) and a short note. Drawings live in `js/icons.js`, on a 64×64 canvas.

## Location and search

- The phone's exact position stays on the phone and is never saved. Distances are worked out on the device, in a straight line.
- Typing three or more letters of a place sends the text, plus a position rounded to about 10 km, to [Photon](https://photon.komoot.io) (OpenStreetMap data). Photon is a free public service with a fair-use policy, so use your own instance or a paid geocoder if the app gets popular.
- Without a connection, about 110 built-in cities and landmarks still work.
