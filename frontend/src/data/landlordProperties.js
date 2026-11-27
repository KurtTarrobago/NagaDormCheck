export const LANDLORD_PROPERTIES = [
  {
    id: 1,
    name: 'Casa Verde Residences',
    area: 'Peñafrancia',
    bedsAvailable: 10,
    bedsTotal: 18,
    price: 3600,
    status: 'Verified',
    stage: 3,
    image: '/landlord/property1.jpg',
    images: ['/landlord/property1.jpg'],
  },
  {
    id: 2,
    name: 'Bicol Scholar Residences',
    area: 'Peñafrancia',
    bedsAvailable: 10,
    bedsTotal: 18,
    price: 3600,
    status: 'Pending',
    stage: 1,
    image: '/landlord/property2.jpg',
    images: ['/landlord/property2.jpg'],
  },
  {
    id: 3,
    name: 'Casa Verde Residences',
    area: 'Peñafrancia',
    bedsAvailable: 10,
    bedsTotal: 18,
    price: 3600,
    status: 'Verified',
    stage: 3,
    image: '/landlord/property3.jpg',
    images: ['/landlord/property3.jpg'],
  },
]

// stage = index of the current step (0 Submitted, 1 Documents, 2 LGU review, 3 Listed)
export const REGISTRATION_STEPS = ['Submitted', 'Documents', 'LGU review', 'Listed']