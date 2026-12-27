export const BUSINESS = {
  name: 'THE MOMOS JUNCTION',
  wordmark: 'MOMOS JUNCTION',
  tagline: 'Tasty · Fresh · Healthy — Every Bite, Pure Delight',
  shortTagline: 'Every Bite, Pure Delight',
  owner: 'Aman Mulla',
  type: '100% Pure Vegetarian Cafe / Fast Food Restaurant',
  address: 'Old PB Road, Kurbetti Food Court, Belgav Naka, Nippani, Karnataka',
  hoursLabel: '5:00 PM – 11:00 PM IST',
  openHourIST: 17,
  closeHourIST: 23,
  phoneDisplay: '+91 9113509395',
  whatsappDigits: '919113509395',
  whatsappUrl: 'https://wa.me/919113509395',
  instagramHandle: '@_themomosjunction_',
  instagramUrl: 'https://www.instagram.com/_themomosjunction_/',
  upiId: '9113509395@ybl',
  upiPayeeName: 'The Momos Junction',
  // Set true when drop-in .mp4 build videos are placed in public/media/
  useHeroVideos: false,
  media: {
    logo: '/media/logo.png',
    upiQr: '/media/upi-qr.png',
    stallArt: '/media/stall-art.jpg',
    momosLoaded1: '/media/momos-loaded-1.jpg',
    momosLoaded2: '/media/momos-loaded-2.jpg',
    momosSteamed: '/media/momos-steamed.jpg',
  },
}

export const VIBE_GALLERY = [
  {
    src: BUSINESS.media.stallArt,
    alt: 'THE MOMOS JUNCTION stall illustration at Kurbetti Food Court',
    label: 'The Junction Stall',
  },
  {
    src: BUSINESS.media.momosLoaded1,
    alt: 'Loaded cheesy momos plate served hot',
    label: 'Loaded Cheesy Momos',
  },
  {
    src: BUSINESS.media.momosLoaded2,
    alt: 'Crispy golden momos platter with creamy dip',
    label: 'Chef Special Platter',
  },
  {
    src: BUSINESS.media.momosSteamed,
    alt: 'Hand-pleated steamed veg momos poster',
    label: 'Classic Steamed',
  },
]

export const MENU_CATEGORIES = [
  'Steam Momos',
  'Fried Momos',
  'Pizza',
  'Burgers',
  'Sandwiches',
  'French Fries',
  'Cold Coffee',
  'Milkshakes',
  'Mojitos & Mocktails',
  'Cold Drinks',
]

export const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed']
