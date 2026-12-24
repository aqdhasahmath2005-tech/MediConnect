export const specialties = [
  { name: 'General Practice', icon: 'medkit-outline' },
  { name: 'Cardiology', icon: 'heart-outline' },
  { name: 'Dermatology', icon: 'sparkles-outline' },
  { name: 'Paediatrics', icon: 'happy-outline' },
  { name: 'Neurology', icon: 'fitness-outline' },
  { name: 'Orthopaedics', icon: 'body-outline' },
  { name: 'Gynaecology', icon: 'flower-outline' },
  { name: 'ENT', icon: 'ear-outline' },
] as const;
export const healthTips = [
  { id:'t1', icon:'water-outline', title:'Hydration matters', category:'Daily wellbeing', body:'Drink water regularly throughout the day. Needs vary with climate, activity, and health.' },
  { id:'t2', icon:'moon-outline', title:'Prioritise your sleep', category:'Healthy habits', body:'Most adults benefit from seven to nine hours of good-quality sleep each night.' },
  { id:'t3', icon:'walk-outline', title:'Keep moving', category:'Fitness', body:'Try regular movement and enjoyable physical activity. Start gradually if you are inactive.' },
  { id:'t4', icon:'nutrition-outline', title:'Build a balanced plate', category:'Nutrition', body:'Include vegetables, fruit, whole grains, and protein from varied sources when possible.' },
  { id:'t5', icon:'shield-checkmark-outline', title:'Stay up to date on vaccines', category:'Prevention', body:'Ask your healthcare professional which vaccinations and screenings are appropriate for you.' },
  { id:'t6', icon:'sunny-outline', title:'Be sun smart', category:'Prevention', body:'Seek shade during strong sun, wear protective clothing, and use suitable sunscreen.' },
];
export const faqs = [
  {q:'How do I book an appointment?', a:'Choose a doctor, lab test, or health package. Select a day and an available time, review the details, then tap Confirm booking.'},
  {q:'Can I reschedule or cancel?', a:'Yes. Open Bookings, choose a confirmed appointment, and use Reschedule or Cancel. Changes are saved on this device.'},
  {q:'Is a payment taken when I book?', a:'No. The app shows indicative fees; it does not collect payments. Confirm any real-world costs directly with your provider.'},
  {q:'Will I receive reminders?', a:'With notification permission, the app requests a local reminder on your device before your appointment. It is not an SMS or a hospital-generated confirmation.'},
  {q:'Can I book an online consultation?', a:'You can select an in-person or online preference. Video consultation links are not provided by this app.'},
  {q:'Are the doctors and hospitals real?', a:'The care listings are illustrative and are not verified partnerships. Appointments are stored on this device; hospitals do not receive them.'},
  {q:'How is my data stored?', a:'Bookings and profile details are held in a local SQLite database on this device; the login identifier is stored in the device secure store. Do not enter sensitive real patient details.'},
];
