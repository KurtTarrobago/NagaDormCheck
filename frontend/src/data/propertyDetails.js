import { REQUIRED_DOCUMENTS } from './registrationData'

// Builds the documents and activity log shown on the Property View.
// TODO: replace with data from the Laravel API once the backend is ready
export function buildDetail(property, change) {
  const changes = change ?? { docs: {}, activity: [] }
  const isSample = !property.documentNames
  const listed = property.status === 'Verified'

  const documents = REQUIRED_DOCUMENTS.map((doc, index) => {
    let name = property.documentNames?.[doc.id] ?? `${doc.id}-sample.pdf`
    let verified = isSample && (listed || index < 3)

    const replaced = changes.docs[doc.id]
    if (replaced) {
      name = replaced.name
      verified = false
    }
    return { ...doc, name, verified }
  })

  const activity = [
    ...changes.activity,
    {
      id: 'submitted',
      title: 'Submitted Registration',
      text: 'Application sent to the Naga City LGU for review.',
      at: property.submittedAt,
    },
  ]

  if (listed) {
    activity.unshift({
      id: 'listed',
      title: 'Approved and listed',
      text: 'The Naga City LGU approved this property for public listing.',
    })
  }

  return { documents, activity }
}