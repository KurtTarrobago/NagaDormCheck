// Sample data. TODO: replace with conversations from the Laravel API
export const BOARDER_CONVERSATIONS = [
  {
    id: 1,
    name: 'Rosa Marmot',
    role: 'Owner',
    property: 'Casa Grande Residences',
    price: 3500,
    bedsOpen: 2,
    approved: true,
    unread: 2,
    messages: [
      { id: 101, from: 'me', text: 'Good day po! Is there still a bed available?', at: '2026-11-20T09:10:00' },
      { id: 102, from: 'them', text: 'Yes, a bed is available. You may visit from 9 AM to 5 PM.', at: '2026-11-20T09:14:00' },
      { id: 103, from: 'them', text: 'Let me know which day works for you.', at: '2026-11-20T09:16:00' },
    ],
  },
  {
    id: 2,
    name: 'Ben Villanueva',
    role: 'Owner',
    property: 'Sample Boarding House',
    price: 1500,
    bedsOpen: 5,
    approved: true,
    unread: 0,
    messages: [
      { id: 201, from: 'me', text: 'Hello, is water included in the rent?', at: '2026-11-18T14:02:00' },
      { id: 202, from: 'them', text: 'Yes, water is included. Electricity is split per room.', at: '2026-11-18T14:20:00' },
    ],
  },
]