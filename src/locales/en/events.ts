export default {
  meta: { title: 'Our events' },
  hero: { title: 'Our events', text: 'Awareness sessions, camps and community moments, told by the team that ran them.' },
  list: { title: 'Sessions so far', more: 'Read the full story' },
  // Any order works, the page sorts by date. date is YYYY-MM-DD.
  events: [
    {
      date: '2026-08-06',
      place: 'Kuppam',
      title: 'Mental Health Awareness',
      text: ['Our team organised a mental health awareness session to help people talk openly about stress, anxiety and emotional wellbeing. The focus was on reducing stigma, building support, and reminding everyone that seeking help is a positive step toward healing.'],
    },
    {
      date: '2026-08-05',
      place: 'Kuppam',
      title: 'Mental Health Awareness Program',
      text: [
        'Sankalpam conducted a mental health awareness session to help people understand that mental wellbeing is as important as physical health. The session covered common stress, anxiety and emotional challenges, and encouraged open conversations without fear or judgment.',
        'Volunteers and facilitators shared simple ways to support oneself and others: listening with care, seeking help early, and reducing stigma around mental health. Participants learned that asking for support is a sign of strength, not weakness.',
        'Through this camp, we aim to build a community where every person feels safe to talk, heal and grow. Because when we care for the mind, we care for the whole person.',
      ],
    },
  ],
  field: {
    title: 'From the field',
    text: 'A general collection of photos of our team and the people we meet. They do not show the events listed above.',
    previous: 'Previous photo', next: 'Next photo', viewer: 'Photo viewer',
    // Same order as PHOTOS in Events.tsx
    photos: [
      'A man at a microphone speaking to rows of seated people in a hall',
      'A man speaking into a microphone behind a table, with framed portraits on the wall',
      'A woman speaking to a large room of seated adults',
      'Eight women standing together on a conference stage',
      'A teacher at a blackboard with children sitting on the classroom floor',
      'A woman in a green sari handing stationery to a schoolboy',
      'A group of people standing together in a training room',
      'A man being honoured with a shawl beside a table',
    ],
  },
  cta: { title: 'Want a session where you live, teach or work?', text: 'Tell us about your village, school or organisation and what people there are facing.', button: 'Contact our team' },
}
