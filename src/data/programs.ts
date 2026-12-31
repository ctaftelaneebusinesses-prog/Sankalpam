/** Order, colour ground and photos of the three programs. Text lives in locales/<lang>/initiatives.ts;
 *  photo n is described by programs.<slug>.alts[n]. */
export type Slug = 'manodaya' | 'manoshiksha' | 'manoraksha'
export const PROGRAMS: { slug: Slug; ground: string; outcomes: string; photos: { name: string; position?: string }[] }[] = [
  { slug: 'manodaya', ground: 'lilac', outcomes: 'plum', photos: [{ name: 'village-meeting', position: '30% 50%' }, { name: 'women-conference', position: '50% 60%' }, { name: 'village-speaker', position: '50% 38%' }, { name: 'village-honour', position: '45% 50%' }] },
  { slug: 'manoshiksha', ground: 'violet', outcomes: 'mist', photos: [{ name: 'classroom', position: '0 0' }, { name: 'school-assembly', position: '70% 60%' }, { name: 'school-supplies', position: '50% 50%' }] },
  { slug: 'manoraksha', ground: 'plum', outcomes: 'violet', photos: [{ name: 'training-room', position: '50% 88%' }, { name: 'training-group', position: '50% 40%' }, { name: 'parents-session', position: '40% 60%' }] },
]
