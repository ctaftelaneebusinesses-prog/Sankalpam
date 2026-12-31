export default {
  meta: { title: 'Volunteer' },
  hero: {
    title: 'Your time and skills can change lives',
    lead: 'Join us as a volunteer and support mental wellness in your community.',
    apply: 'Apply to volunteer',
    photoAlt: 'A woman with a microphone speaking to a room full of seated adults',
  },
  why: {
    title: 'Why volunteer? Because wellbeing lasts when communities help build it.',
    points: [
      { title: 'You help care arrive early', text: 'Our work is to reach children, families and individuals before a crisis does. That takes people on the ground.' },
      { title: 'You help reduce stigma', text: 'In rural and semi-urban regions, mental health is still hard to talk about. Every open conversation makes the next one easier.' },
      { title: 'You bring what you already know', text: 'Organising, teaching, writing, listening, raising funds: there is a place for many kinds of skill.' },
    ],
  },
  form: {
    areaTitle: 'Where would you like to help?',
    areaHint: 'Choose the area that suits you best.',
    areas: {
      awareness: { name: 'Community awareness', text: 'Help more people talk openly about mental health.' },
      support: { name: 'Mental health support', text: 'Assist the team in its emotional support work.' },
      events: { name: 'Event support', text: 'Help programs and gatherings run well.' },
      content: { name: 'Content and social media', text: 'Write, design, photograph or share our work.' },
      fundraising: { name: 'Fundraising', text: 'Help bring in the support our programs need.' },
      training: { name: 'Training and workshops', text: 'Help prepare and deliver learning sessions.' },
    },
    title: 'Your application',
    name: 'Full name', email: 'Email', phone: 'Phone number', city: 'City, town or village', area: 'Area of interest',
    message: 'Anything you would like us to know (optional)',
    submit: 'Send application',
    review: 'Our team reads each application and replies after reviewing it.',
    mailSubject: 'Volunteer application',
  },
  other: {
    title: 'Rather help in another way?',
    text: 'You can support the work with a donation, or bring your organisation on board as a partner.',
    donate: 'Make a donation', partner: 'CSR and partnerships',
  },
}
