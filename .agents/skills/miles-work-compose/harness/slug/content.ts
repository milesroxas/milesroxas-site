import { frame, type Opening, prose } from '../kit'

// Every word and every file of the entry, once. Variants import from here and never hold copy of their own.
// This sample renders as copied. Replace all of it.

export const media = {
  hero: frame('Hero', 1920, 1080),
  results: frame('Shot 2: the results screen', 3200, 1800),
}

export const opening: Opening = {
  slug: 'SLUG',
  title: 'Title From The Draft',
  client: { id: 0, title: 'Client', updatedAt: '', createdAt: '' },
  industry: 'Industry',
  role: 'Role',
  capabilities: [{ id: 0, title: 'Capability', updatedAt: '', createdAt: '' }],
  hero: { media: media.hero },
  intro: { body: prose('The intro, word for word.') },
  link: { url: 'https://example.com' },
}

export const copy = {
  first: {
    heading: 'The first section heading',
    body: prose('Paragraph one, word for word.', 'Paragraph two.'),
    results: prose('The caption for the results artifact.'),
  },
}
