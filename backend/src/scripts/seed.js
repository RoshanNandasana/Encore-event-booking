import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { TIMEZONE_OFFSET } from '../config/constants.js';
import { env } from '../config/env.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import { passwordProblem } from '../validators/authValidator.js';
import { buildSearchText } from '../utils/search.js';

const dateInDays = (days, time) => {
  const day = new Date(Date.now() + days * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return new Date(`${day}T${time}:00${TIMEZONE_OFFSET}`);
};

const SAMPLES = [
  ['CLDPLY01', 'Coldplay Tribute Night', 'DY Patil Stadium', 'Mumbai', 'concert', 12, '19:00', 4500, 200, '/Images/Singer Leads a Sea of Stadium Lights.png'],
  ['ARIJIT01', 'Arijit Singh Live', 'Jio World Garden', 'Mumbai', 'concert', 20, '19:30', 2999, 60, '/Images/Arijit Singh singing under indigo lights.png'],
  ['STANDUP1', 'Stand-up Comedy Saturday', 'The Habitat', 'Mumbai', 'comedy', 6, '20:00', 499, 8, '/Images/Mischievous comic under crimson lights.png'],
  ['CRICKET1', 'City Cricket Finals', 'Narendra Modi Stadium', 'Ahmedabad', 'sports', 15, '18:00', 1499, 500, '/Images/Lofted Drive Under Floodlights.png'],
  ['DEVCONF1', 'DevCraft Conference', 'HITEX Centre', 'Hyderabad', 'conference', 30, '10:00', 1999, 150, '/Images/Engineer Presenting on a Tech Stage.png'],
  ['THEATRE1', 'Midnight Monologues', 'Prithvi Theatre', 'Mumbai', 'theatre', 9, '21:00', 700, 1, '/Images/Midnight Monologue in Amber Light.png'],
  ['FEST0001', 'Sunset Food and Music Fest', 'Mahalaxmi Lawns', 'Pune', 'festival', 25, '16:00', 0, 300, '/Images/Sunset Paneer Tikka and Live Music.png'],
  ['WORKSHP1', 'Pottery Weekend Workshop', 'Clay Studio', 'Bengaluru', 'workshop', 4, '11:00', 1200, 0, '/Images/Hands Shaping a Terracotta Vase.png'],
  ['INDIE001', 'Indie Rooftop Sessions', 'Antisocial', 'Delhi', 'concert', 2, '20:30', 899, 40, '/Images/Rooftop Song Under Delhi Lights.png'],
  ['MARATHN1', 'Coastal Night Run', 'Marine Drive', 'Mumbai', 'sports', 40, '22:00', 600, 1000, '/Images/Midnight runners beneath Mumbai\u2019s Queen\u2019s Necklace.png']
];

async function seed() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const problem = passwordProblem(password);
  if (!email || problem) throw new Error(problem ?? 'ADMIN_EMAIL is required');

  const userEmail = (process.env.USER_EMAIL || 'user@example.com').trim().toLowerCase();
  const userPassword = process.env.USER_PASSWORD || 'UserPass123';
  const userProblem = passwordProblem(userPassword);
  if (userProblem) throw new Error(`Sample user: ${userProblem}`);

  await connectDatabase(env.mongoUri);
  await User.updateOne(
    { email },
    {
      $set: { name: process.env.ADMIN_NAME || 'Admin', role: 'admin', passwordHash: await bcrypt.hash(password, 12) }
    },
    { upsert: true }
  );
  await User.updateOne(
    { email: userEmail },
    {
      $set: { name: process.env.USER_NAME || 'Asha Patel', role: 'user', passwordHash: await bcrypt.hash(userPassword, 12) }
    },
    { upsert: true }
  );

  for (const [code, name, venue, city, category, days, time, price, seats, imageUrl] of SAMPLES) {
    const event = { code, name, venue, city, category };
    await Event.updateOne(
      { code },
      {
        $setOnInsert: {
          ...event,
          startsAt: dateInDays(days, time),
          pricePaise: price * 100,
          capacity: seats,
          availableSeats: seats,
          description: `${name} comes to ${venue}, ${city}. Doors open one hour before the show. Carry a valid photo ID.`,
          searchText: buildSearchText(event)
        },
        $set: { imageUrl }
      },
      { upsert: true }
    );
  }
  console.log(`Seeded ${SAMPLES.length} events, admin ${email}, and user ${userEmail}`);
}

try {
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
