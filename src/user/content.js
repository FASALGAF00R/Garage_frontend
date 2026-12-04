import { Bell, Car, History, ReceiptIndianRupee } from 'lucide-react';

export const brand = 'GarageGO';

// Planned customer features. None of these are built yet, so they are shown as "Coming soon".
export const features = [
  {
    icon: Car,
    title: 'Vehicle status',
    text: 'See whether your vehicle is received, being repaired or ready for pickup.',
  },
  {
    icon: History,
    title: 'Parts history',
    text: 'Look back at every part changed on your vehicle, with the date and price.',
  },
  {
    icon: ReceiptIndianRupee,
    title: 'Bills and payments',
    text: 'Check what you have paid and any balance that is still due.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    text: 'Get an update when work starts, changes or finishes.',
  },
];
