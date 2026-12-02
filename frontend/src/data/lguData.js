import { REQUIRED_DOCUMENTS } from './registrationData'

export const STAFF_NAME = 'Engr. Ramon Dela Cruz'
export const STAFF_AVATAR = '/lgu/staff.jpg'

// Same six documents the landlord uploads during registration
export const REVIEW_DOCUMENTS = REQUIRED_DOCUMENTS.map((doc) => ({
  id: doc.id,
  title: doc.title,
  category: doc.office,
  file: `${doc.id}-sample.pdf`,
}))

export const INSPECTION_AREAS = ['Building review', 'Fire safety']
export const VIOLATION_AREAS = ['Fire safety', 'Building', 'Sanitary', 'Other']
export const SEVERITIES = ['Minor', 'Major', 'Critical']

// Sample data. TODO: replace with applications from the Laravel API
export const LGU_APPLICATIONS = [
  {
    id: 1,
    name: 'Bicol Scholars Residence',
    ref: 'NDC-2026-3920',
    owner: 'Maria Santos',
    contact: '0917 555 0148',
    barangay: 'Tinago',
    address: '12 Panganiban Drive, Tinago, Naga City',
    description:
      'A student dormitory near major universities, with study areas, secure entry, and accessible fire exits on every floor.',
    type: 'Dormitory',
    rooms: 9,
    beds: 28,
    bedsOpen: 10,
    rate: 3600,
    submittedAt: '2026-11-17',
    status: 'Under review',
    image: '/lgu/app1.jpg',
  },
  {
    id: 2,
    name: 'Lakeside Student Homes',
    ref: 'NDC-2026-0185',
    owner: 'Antonio Reyes',
    contact: '0918 555 0192',
    barangay: 'San Francisco',
    address: '45 Magsaysay Avenue, San Francisco, Naga City',
    description: 'Shared rooms and bedspaces a short walk from the city center.',
    type: 'Boarding house',
    rooms: 12,
    beds: 36,
    bedsOpen: 8,
    rate: 2800,
    submittedAt: '2026-11-10',
    status: 'Under review',
    image: '/lgu/app2.jpg',
  },
  {
    id: 3,
    name: 'Sunflower Dormitory',
    ref: 'NDC-2026-0162',
    owner: 'Maria Santos',
    contact: '0917 555 0148',
    barangay: 'Dayangdang',
    address: '8 Dayangdang Road, Dayangdang, Naga City',
    description: 'Quiet dormitory with a study lounge and laundry area.',
    type: 'Dormitory',
    rooms: 8,
    beds: 24,
    bedsOpen: 5,
    rate: 3200,
    submittedAt: '2026-11-02',
    status: 'Under review',
    image: '/lgu/app3.jpg',
  },
  {
    id: 4,
    name: 'Garden View Residences',
    ref: 'NDC-2026-0170',
    owner: 'Jose Rivera',
    contact: '0919 555 0175',
    barangay: 'Peñafrancia',
    address: '21 Peñafrancia Avenue, Peñafrancia, Naga City',
    description: 'Apartment-style rooms with a shared garden and CCTV.',
    type: 'Apartment',
    rooms: 10,
    beds: 20,
    bedsOpen: 6,
    rate: 4000,
    submittedAt: '2026-09-18',
    status: 'Approved',
    image: '/lgu/app4.jpg',
  },
  {
    id: 5,
    name: 'Casa Verde Residences',
    ref: 'NDC-2026-0101',
    owner: 'Rosa Marmot',
    contact: '0917 555 0111',
    barangay: 'Peñafrancia',
    address: '5 Peñafrancia Avenue, Peñafrancia, Naga City',
    description: 'Well-kept residence with Wi-Fi, a study area, and secure entry.',
    type: 'Dormitory',
    rooms: 9,
    beds: 18,
    bedsOpen: 10,
    rate: 3600,
    submittedAt: '2026-08-05',
    status: 'Approved',
    image: '/lgu/app5.jpg',
  },
  {
    id: 6,
    name: 'Riverside Boarding House',
    ref: 'NDC-2026-0140',
    owner: 'Elena Garcia',
    contact: '0920 555 0133',
    barangay: 'Tinago',
    address: '3 Riverside Street, Tinago, Naga City',
    description: 'Simple boarding house near the river road.',
    type: 'Boarding house',
    rooms: 6,
    beds: 14,
    bedsOpen: 4,
    rate: 2200,
    submittedAt: '2026-10-21',
    status: 'Needs correction',
    image: '/lgu/app6.jpg',
  },
]

const SEED_EXPIRY = {
  4: { building: '2027-01-10', fire: '2027-01-10' },
  5: { building: '2027-08-05', fire: '2027-08-05' },
}

// Builds the starting review state for an application
export function seedReview(app) {
  const at = (date) => `${date}T09:00:00`
  const review = {
    status: app.status,
    docs: {},
    inspections: [],
    violations: [],
    history: [
      {
        id: `h-${app.id}-sub`,
        title: 'Submitted registration',
        text: 'Application sent to the Naga City LGU for review.',
        by: app.owner,
        at: at(app.submittedAt),
      },
    ],
    remarks: '',
    expiry: SEED_EXPIRY[app.id] ?? { building: '', fire: '' },
  }

  if (app.id === 1) {
    const first = REVIEW_DOCUMENTS[0]
    review.docs[first.id] = { at: at('2026-11-17'), by: STAFF_NAME }
    review.history.unshift({
      id: 'h-1-doc',
      title: 'Verified document',
      text: first.title,
      by: STAFF_NAME,
      at: at('2026-11-17'),
    })
  }

  if (app.status === 'Approved') {
    REVIEW_DOCUMENTS.forEach((d) => {
      review.docs[d.id] = { at: at(app.submittedAt), by: STAFF_NAME }
    })
    review.inspections = INSPECTION_AREAS.map((area, i) => ({
      id: `i-${app.id}-${i}`,
      area,
      date: app.submittedAt,
      result: 'Passed',
      findings: 'All requirements met.',
      by: STAFF_NAME,
    }))
    review.history.unshift({
      id: `h-${app.id}-ok`,
      title: 'Approved and published',
      text: 'Added to the public directory.',
      by: STAFF_NAME,
      at: at(app.submittedAt),
    })
  }

  if (app.id === 4) {
    review.violations.push({
      id: 'v-4-1',
      area: 'Fire safety',
      text: 'Blocked fire exit on the second floor',
      severity: 'Major',
      deadline: '2026-12-15',
      status: 'Open',
      at: at('2026-11-12'),
    })
  }

  if (app.status === 'Needs correction') {
    review.remarks = 'Please upload a clearer copy of the building permit.'
  }

  return review
}

export const STATUS_STYLES = {
  'Under review': 'bg-amber-50 border-amber-300 text-amber-800',
  'Needs correction': 'bg-rose-50 border-rose-300 text-rose-800',
  Approved: 'bg-green-50 border-green-300 text-green-800',
  Rejected: 'bg-slate-100 border-slate-300 text-slate-700',
}

export function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export function formatDate(value) {
  if (!value) return ''
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}