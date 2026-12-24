// Everything is stored in SI: metres, kilograms, litres, seconds, metres/second.
// Object sizes are typical real-world figures, not exact ones.
// [icon, singular, plural, size, what we measured]
const u = (icon, one, many, size, note) => ({ id: icon, icon, one, many, size, note });

const LENGTH = [
  u('penny', 'penny', 'pennies', 0.01905, 'laid flat, edge to edge'),
  u('popsicle', 'Popsicle', 'Popsicles', 0.19, 'end to end, stick included'),
  u('llama', 'llama', 'llamas', 1.8, 'nose to tail, reluctantly'),
  u('banana', 'banana', 'bananas', 0.18, 'end to end, for scale'),
  u('hotdog', 'hot dog', 'hot dogs', 0.152, 'end to end, no ketchup'),
  u('dachshund', 'dachshund', 'dachshunds', 0.65, 'nose to tail'),
  u('duck', 'rubber duck', 'rubber ducks', 0.08, 'bill to tail'),
  u('gnome', 'garden gnome', 'garden gnomes', 0.3, 'head to toe, hat included'),
  u('baguette', 'baguette', 'baguettes', 0.65, 'end to end, fresh'),
  u('flamingo', 'flamingo', 'flamingos', 1.2, 'stacked on one leg'),
  u('piano', 'grand piano', 'grand pianos', 2.74, 'concert size, lid closed'),
  u('giraffe', 'giraffe', 'giraffes', 5, 'hoof to horn'),
  u('bus', 'school bus', 'school buses', 12, 'bumper to bumper'),
  u('whale', 'blue whale', 'blue whales', 25, 'nose to tail'),
  u('field', 'football field', 'football fields', 109.7, 'end zones included'),
];

export const CATEGORIES = {
  distance: { tab: 'Far', ask: 'How far is', icon: 'field', units: LENGTH, first: 'popsicle',
    inputs: { miles: 1609.344, km: 1000, ft: 0.3048, yards: 0.9144, m: 1 } },
  weight: {
    tab: 'Heavy', ask: 'How heavy is', icon: 'hippo', first: 'llama',
    inputs: { lb: 0.45359237, kg: 1, 'US tons': 907.18474, tonnes: 1000, oz: 0.028349523, g: 0.001 },
    units: [
      u('llama', 'llama', 'llamas', 140, 'fully grown, mildly annoyed'),
      u('penny', 'penny', 'pennies', 0.0025, 'any US penny since 1983'),
      u('popsicle', 'Popsicle', 'Popsicles', 0.05, 'before melting'),
      u('banana', 'banana', 'bananas', 0.12, 'peeled'),
      u('cat', 'house cat', 'house cats', 4.5, 'not counting attitude'),
      u('goose', 'angry goose', 'angry geese', 5, 'they are all angry'),
      u('bowling', 'bowling ball', 'bowling balls', 6.8, 'the 15-pound one'),
      u('pizza', 'slice of pizza', 'slices of pizza', 0.107, 'plain cheese'),
      u('bee', 'honeybee', 'honeybees', 0.0001, 'off duty, no pollen'),
      u('watermelon', 'watermelon', 'watermelons', 9, 'the whole thing'),
      u('piano', 'grand piano', 'grand pianos', 480, 'concert size'),
      u('hippo', 'hippo', 'hippos', 1500, 'hungry'),
      u('whale', 'blue whale', 'blue whales', 140000, 'just the one, usually'),
    ],
    subjects: [
      ['a pickup truck', 2300], ['a loaded semi truck', 36287], ['the Statue of Liberty', 204117],
      ['a T. rex', 8000], ['a gallon of milk', 3.9], ['the Titanic', 47450000],
      ['a jumbo jet at takeoff', 412775], ['the International Space Station', 420000],
      ['a newborn baby', 3.4], ['a refrigerator', 110], ['the Eiffel Tower', 10100000], ['planet Earth', 5.972e24],
    ],
  },
  height: {
    tab: 'Tall', ask: 'How tall is', icon: 'giraffe', first: 'gnome', units: LENGTH,
    inputs: { ft: 0.3048, in: 0.0254, m: 1, cm: 0.01 },
    subjects: [
      ['the Eiffel Tower', 330], ['Mount Everest', 8849], ['the Burj Khalifa', 828], ['the Statue of Liberty', 93],
      ['a basketball hoop', 3.048], ['the Empire State Building', 443], ['a T. rex', 3.7], ['Niagara Falls', 51],
      ['the Great Pyramid', 138.5], ['a coast redwood', 116],
    ],
  },
  volume: {
    tab: 'Big', ask: 'How much fits in', icon: 'tub', first: 'can',
    inputs: { gal: 3.785411784, L: 1, 'fl oz': 0.0295735, 'cu ft': 28.316847, mL: 0.001 },
    units: [
      u('can', 'soda can', 'soda cans', 0.355, 'a 12-ounce can, emptied out'),
      u('mug', 'mug of coffee', 'mugs of coffee', 0.35, 'before the meeting'),
      u('ketchup', 'ketchup packet', 'ketchup packets', 0.008, 'squeezed individually'),
      u('spoon', 'teaspoon', 'teaspoons', 0.00492892, 'leveled off, one by one'),
      u('pingpong', 'ping-pong ball', 'ping-pong balls', 0.0335, 'melted down, no gaps'),
      u('fishbowl', 'goldfish bowl', 'goldfish bowls', 4, 'fish relocated'),
      u('watermelon', 'watermelon', 'watermelons', 9, 'blended'),
      u('tub', 'bathtub', 'bathtubs', 150, 'filled for a proper soak'),
      u('pool', 'Olympic pool', 'Olympic pools', 2500000, 'no running'),
    ],
    subjects: [
      ['a gas tank', 57], ['a hot tub', 1500], ['a cement mixer truck', 7600], ['a backyard pool', 75000],
      ['a refrigerator', 700], ['the Goodyear Blimp', 8425000], ['a keg of beer', 58.7], ['a school bus', 60000],
      ['Lake Superior', 1.21e16], ['the Pacific Ocean', 7.1e20],
    ],
  },
  time: {
    tab: 'Long', ask: 'How long is', icon: 'tv', first: 'shark',
    inputs: { minutes: 60, hours: 3600, days: 86400, years: 31557600, seconds: 1 },
    units: [
      u('shark', 'play of “Baby Shark”', 'plays of “Baby Shark”', 136, 'back to back, sorry'),
      u('popcorn', 'bag of microwave popcorn', 'bags of microwave popcorn', 180, 'one at a time'),
      u('eye', 'blink', 'blinks', 0.3, 'non-stop'),
      u('egg', 'hard-boiled egg', 'hard-boiled eggs', 600, 'in a very small pot'),
      u('cat', 'cat nap', 'cat naps', 900, 'one after another, as is tradition'),
      u('tv', 'sitcom episode', 'sitcom episodes', 1320, 'ads skipped'),
      u('ship', 'viewing of “Titanic”', 'viewings of “Titanic”', 11640, 'there was room on the door'),
      u('elephant', 'elephant pregnancy', 'elephant pregnancies', 57888000, 'about 22 months each'),
    ],
    subjects: [
      ['a work week', 144000], ['a year', 31557600], ['a flight from New York to London', 25200],
      ['a human lifetime', 2.3e9], ['a baseball game', 9500], ['the trip to Mars', 1.8e7], ['summer vacation', 6048000],
      ['a coffee break', 900], ['the age of the universe', 4.35e17],
    ],
  },
  speed: {
    tab: 'Fast', ask: 'How fast is', icon: 'snail', first: 'snail',
    inputs: { mph: 0.44704, 'km/h': 1 / 3.6, knots: 0.514444, 'm/s': 1 },
    units: [
      u('snail', 'garden snail', 'garden snails', 0.013, 'top speeds added together'),
      u('ketchup', 'blob of ketchup', 'blobs of ketchup', 0.0125, 'the fastest Heinz allows out of the bottle'),
      u('tortoise', 'giant tortoise', 'giant tortoises', 0.075, 'top speeds added together'),
      u('vacuum', 'robot vacuum', 'robot vacuums', 0.3, 'on hardwood, before the rug'),
      u('bee', 'honeybee', 'honeybees', 6.7, 'late for work'),
      u('hippo', 'charging hippo', 'charging hippos', 8.3, 'please keep back'),
      u('cat', 'startled cat', 'startled cats', 13.4, 'it saw a cucumber'),
      u('llama', 'galloping llama', 'galloping llamas', 15.6, 'top speeds added together'),
      u('goose', 'angry goose', 'angry geese', 18, 'in flight, toward you'),
    ],
    subjects: [
      ['highway traffic', 29.0576], ['a passenger jet', 250], ['Usain Bolt', 12.4], ['the speed of light', 299792458],
      ['the speed of sound', 343], ['a cheetah', 29], ['a rocket to orbit', 7800], ['a golf cart', 6.7],
      ['a walk in the park', 1.4],
    ],
  },
};

// [name, latitude, longitude, extra words to search by]
export const PLACES = `New York City|40.7128|-74.006|nyc manhattan usa
Los Angeles|34.0522|-118.2437|la california usa
Chicago|41.8781|-87.6298|illinois usa
Houston|29.7604|-95.3698|texas usa
Phoenix|33.4484|-112.074|arizona usa
Philadelphia|39.9526|-75.1652|pennsylvania usa
San Antonio|29.4241|-98.4936|texas alamo usa
San Diego|32.7157|-117.1611|california usa
Dallas|32.7767|-96.797|texas usa
Austin|30.2672|-97.7431|texas usa
San Francisco|37.7749|-122.4194|california usa
Seattle|47.6062|-122.3321|washington usa
Denver|39.7392|-104.9903|colorado usa
Washington, D.C.|38.9072|-77.0369|dc white house usa
Boston|42.3601|-71.0589|massachusetts usa
Nashville|36.1627|-86.7816|tennessee usa
Las Vegas|36.1699|-115.1398|nevada usa
Portland|45.5152|-122.6784|oregon usa
Detroit|42.3314|-83.0458|michigan usa
Atlanta|33.749|-84.388|georgia usa
Miami|25.7617|-80.1918|florida usa
Orlando|28.5384|-81.3789|florida usa
Minneapolis|44.9778|-93.265|minnesota usa
New Orleans|29.9511|-90.0715|louisiana usa
Salt Lake City|40.7608|-111.891|utah usa
Kansas City|39.0997|-94.5786|missouri usa
St. Louis|38.627|-90.1994|missouri arch usa
Charlotte|35.2271|-80.8431|north carolina usa
Indianapolis|39.7684|-86.1581|indiana usa
Anchorage|61.2181|-149.9003|alaska usa
Honolulu|21.3069|-157.8583|hawaii usa
Toronto|43.6532|-79.3832|canada
Vancouver|49.2827|-123.1207|canada
Montreal|45.5017|-73.5673|canada
Mexico City|19.4326|-99.1332|mexico
Cancún|21.1619|-86.8515|cancun mexico
Havana|23.1136|-82.3666|cuba
Bogotá|4.711|-74.0721|bogota colombia
Lima|-12.0464|-77.0428|peru
Rio de Janeiro|-22.9068|-43.1729|brazil
São Paulo|-23.5505|-46.6333|sao paulo brazil
Buenos Aires|-34.6037|-58.3816|argentina
London|51.5074|-0.1278|england uk
Edinburgh|55.9533|-3.1883|scotland uk
Dublin|53.3498|-6.2603|ireland
Paris|48.8566|2.3522|france
Madrid|40.4168|-3.7038|spain
Barcelona|41.3851|2.1734|spain
Lisbon|38.7223|-9.1393|portugal
Rome|41.9028|12.4964|italy
Venice|45.4408|12.3155|italy
Berlin|52.52|13.405|germany
Munich|48.1351|11.582|germany
Amsterdam|52.3676|4.9041|netherlands
Brussels|50.8503|4.3517|belgium
Zurich|47.3769|8.5417|switzerland
Vienna|48.2082|16.3738|austria
Prague|50.0755|14.4378|czechia
Warsaw|52.2297|21.0122|poland
Copenhagen|55.6761|12.5683|denmark
Oslo|59.9139|10.7522|norway
Stockholm|59.3293|18.0686|sweden
Helsinki|60.1699|24.9384|finland
Reykjavík|64.1466|-21.9426|reykjavik iceland
Athens|37.9838|23.7275|greece
Istanbul|41.0082|28.9784|turkey
Kyiv|50.4501|30.5234|kiev ukraine
Cairo|30.0444|31.2357|egypt
Marrakesh|31.6295|-7.9811|morocco
Lagos|6.5244|3.3792|nigeria
Nairobi|-1.2921|36.8219|kenya
Cape Town|-33.9249|18.4241|south africa
Dubai|25.2048|55.2708|uae
Mumbai|19.076|72.8777|india
New Delhi|28.6139|77.209|india
Bangkok|13.7563|100.5018|thailand
Singapore|1.3521|103.8198|
Jakarta|-6.2088|106.8456|indonesia
Manila|14.5995|120.9842|philippines
Hong Kong|22.3193|114.1694|
Beijing|39.9042|116.4074|china
Shanghai|31.2304|121.4737|china
Seoul|37.5665|126.978|korea
Tokyo|35.6762|139.6503|japan
Sydney|-33.8688|151.2093|australia
Melbourne|-37.8136|144.9631|australia
Auckland|-36.8509|174.7645|new zealand
The Eiffel Tower|48.8584|2.2945|paris france
The Statue of Liberty|40.6892|-74.0445|new york
The Grand Canyon|36.0544|-112.1401|arizona
Mount Rushmore|43.8791|-103.4591|south dakota
Yellowstone|44.428|-110.5885|wyoming old faithful
Niagara Falls|43.0962|-79.0377|canada new york
Area 51|37.235|-115.8111|nevada aliens
Disneyland|33.8121|-117.919|california anaheim
Walt Disney World|28.3852|-81.5639|florida orlando
The Golden Gate Bridge|37.8199|-122.4783|san francisco
Mount Everest|27.9881|86.925|nepal
The Great Pyramid of Giza|29.9792|31.1342|egypt
Stonehenge|51.1789|-1.8262|england
The Taj Mahal|27.1751|78.0421|india agra
Machu Picchu|-13.1631|-72.545|peru
Easter Island|-27.1127|-109.3497|chile
Loch Ness|57.3229|-4.4244|scotland monster
The Bermuda Triangle|25|-71|ocean
The North Pole|90|0|santa
The South Pole|-90|0|antarctica
World’s Largest Ball of Twine|39.5092|-98.4339|kansas cawker city`
  .split('\n').map((l) => {
    const [name, lat, lon, tags] = l.split('|');
    return { name, lat: +lat, lon: +lon, tags };
  })
  .concat([
    { name: 'The Moon', away: 384400000, tags: 'space' },
    { name: 'The Sun', away: 149597870700, tags: 'space' },
    { name: 'Mars, on a good day', away: 54600000000, tags: 'space planet' },
  ]);
