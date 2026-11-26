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
  },
]

// stage = index of the current step (0 Submitted, 1 Documents, 2 LGU review, 3 Listed)
export const REGISTRATION_STEPS = ['Submitted', 'Documents', 'LGU review', 'Listed']