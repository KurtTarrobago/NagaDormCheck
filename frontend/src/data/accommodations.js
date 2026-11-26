// Automatically detects all room photos in public/rooms/ (e.g., room1.jpg, room1-2.jpg, room1-3.jpg, room1-4.jpg...)
const ALL_ROOM_FILES = Object.keys(
  import.meta.glob('/public/rooms/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}')
).map((path) => path.replace('/public', ''))

function getRoomImages(roomNumber, fallback) {
  const prefix = `/rooms/room${roomNumber}`
  const matched = ALL_ROOM_FILES.filter((file) => {
    const base = file.slice(0, file.lastIndexOf('.'))
    return base === prefix || base.startsWith(`${prefix}-`)
  }).sort((a, b) => {
    const getOrder = (f) => {
      const m = f.match(/-(\d+)\.[^.]+$/)
      return m ? Number(m[1]) : 1
    }
    return getOrder(a) - getOrder(b)
  })

  return matched.length > 0 ? matched : fallback
}

const room1Images = getRoomImages(1, ['/rooms/room1.jpg'])
const room2Images = getRoomImages(2, ['/rooms/room2.jpg'])
const room3Images = getRoomImages(3, ['/rooms/room3.jpg'])
const room4Images = getRoomImages(4, ['/rooms/room4.jpg'])

const AMENITIES = [
  'Fiber Wi-Fi',
  'Air-Conditioned',
  'Study lounge',
  '24/7 CCTV Camera',
  'Water included',
  'Laundry Area',
]

const DESCRIPTION =
  'A thoughtfully maintained boarding house near Naga City’s schools and daily essentials. Rooms are bright, secure, and designed for focused student living, with dependable utilities and welcoming shared spaces.'

const SCORES = [
  { label: 'Cleanliness', value: 9.1 },
  { label: 'Location', value: 8.4 },
  { label: 'Facilities', value: 8.7 },
  { label: 'Value for money', value: 9.0 },
]

export const ACCOMMODATIONS = [
  {
    id: 1,
    name: 'Casa Grande Residences',
    host: 'Casa Grande',
    type: 'Solo room',
    location: 'Magsaysay Avenue',
    address: 'Zone 5, Magsaysay Avenue, Naga City',
    price: 3500,
    deposit: 3500,
    bedsLeft: 2,
    rating: 4.9,
    reviews: 42,
    status: 'Verified',
    description: DESCRIPTION,
    amenities: AMENITIES,
    scores: SCORES,
    lat: 13.6247,
    lng: 123.1852,
    image: room1Images[0],
    images: room1Images,
  },
  {
    id: 2,
    name: 'Casa Grande Residences',
    host: 'Casa Grande',
    type: 'Solo room',
    location: 'Magsaysay Avenue',
    address: 'Zone 3, Magsaysay Avenue, Naga City',
    price: 3500,
    deposit: 3500,
    bedsLeft: 2,
    rating: 4.9,
    reviews: 42,
    status: 'Pending',
    description: DESCRIPTION,
    amenities: AMENITIES,
    scores: SCORES,
    lat: 13.6262,
    lng: 123.1871,
    image: room2Images[0],
    images: room2Images,
  },
  {
    id: 3,
    name: 'Sample Dormitory',
    host: 'Sample Dormitory',
    type: 'Shared room',
    location: 'Panganiban Drive',
    address: 'Panganiban Drive, Naga City',
    price: 2200,
    deposit: 2200,
    bedsLeft: 0,
    rating: 4.5,
    reviews: 18,
    status: 'Verified',
    description: DESCRIPTION,
    amenities: AMENITIES,
    scores: SCORES,
    lat: 13.6205,
    lng: 123.1921,
    image: room3Images[0],
    images: room3Images,
  },
  {
    id: 4,
    name: 'Sample Boarding House',
    host: 'Sample Boarding House',
    type: 'Bedspace',
    location: 'Concepcion Pequeña',
    address: 'Concepcion Pequeña, Naga City',
    price: 1500,
    deposit: 1500,
    bedsLeft: 5,
    rating: 4.2,
    reviews: 9,
    status: 'Verified',
    description: DESCRIPTION,
    amenities: AMENITIES,
    scores: SCORES,
    lat: 13.6339,
    lng: 123.1894,
    image: room4Images[0],
    images: room4Images,
  },
]