export const CONVERSATIONS = [
  {
    id: 1,
    name: 'Juan Mercado',
    role: 'Boarder',
    property: 'Casa Grande Residences',
    price: 3500,
    bedsOpen: 5,
    approved: true,
    unread: 0,
    messages: [
      { id: 101, from: 'them', text: 'Good day po! Is there still a bed available?', at: '2026-11-15T09:10:00' },
      { id: 102, from: 'me', text: 'Yes, a bed is available. You may visit from 9 AM to 5 PM.', at: '2026-11-15T09:14:00' },
      { id: 103, from: 'them', text: 'Thank you po. Is water and electricity already included?', at: '2026-11-15T09:20:00' },
      { id: 104, from: 'me', text: 'Water is included. Electricity is shared per room based on the meter.', at: '2026-11-15T09:25:00' },
      { id: 105, from: 'them', text: 'Can I visit tomorrow?', at: '2026-11-15T09:31:00' },
    ],
  },
  {
    id: 2,
    name: 'Andrea Lopez',
    role: 'Boarder',
    property: 'Casa Grande Residences',
    price: 3500,
    bedsOpen: 5,
    approved: true,
    unread: 2,
    messages: [
      { id: 201, from: 'them', text: 'Hi, good evening po.', at: '2026-11-15T08:02:00' },
      { id: 202, from: 'them', text: 'I also want to ask about the curfew.', at: '2026-11-15T08:03:00' },
    ],
  },
]