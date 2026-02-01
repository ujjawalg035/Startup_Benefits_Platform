import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Deal from '../models/Deal.js';

dotenv.config();

const deals = [
  {
    title: 'AWS Credits for Startups',
    description: 'Get up to $100,000 in AWS credits to build your cloud infrastructure. Perfect for early-stage startups building scalable applications.',
    category: 'cloud',
    partnerName: 'Amazon Web Services',
    partnerInfo: 'AWS offers the most comprehensive cloud platform with 200+ services.',
    isLocked: false,
    eligibilityConditions: 'Must be an early-stage startup with less than $10M funding.',
    discountValue: 'Up to $100,000 credits',
  },
  {
    title: 'Vercel Pro for Startups',
    description: 'Free Vercel Pro tier for 12 months. Deploy Next.js and frontend apps with zero config.',
    category: 'development',
    partnerName: 'Vercel',
    partnerInfo: 'The platform for frontend developers. Preview deployments and edge functions.',
    isLocked: false,
    eligibilityConditions: 'Active startup or indie hacker.',
    discountValue: '12 months free Pro',
  },
  {
    title: 'HubSpot Marketing Hub',
    description: 'Full access to HubSpot Marketing Hub with advanced automation and analytics.',
    category: 'marketing',
    partnerName: 'HubSpot',
    partnerInfo: 'All-in-one CRM, marketing, and sales platform.',
    isLocked: true,
    eligibilityConditions: 'Verified startup. Must provide company details.',
    discountValue: '90% off first year',
  },
  {
    title: 'Mixpanel Analytics Pro',
    description: 'Product analytics platform to understand user behavior and drive growth.',
    category: 'analytics',
    partnerName: 'Mixpanel',
    partnerInfo: 'Self-serve product analytics for product teams.',
    isLocked: false,
    eligibilityConditions: 'Startups under $5M ARR.',
    discountValue: '50% off annual plan',
  },
  {
    title: 'Notion Team Plan',
    description: 'Unlimited blocks and file uploads for your team. Documentation and project management.',
    category: 'productivity',
    partnerName: 'Notion',
    partnerInfo: 'One workspace. Every team. Write, plan, and collaborate.',
    isLocked: false,
    eligibilityConditions: 'Teams of 2-50.',
    discountValue: '6 months free',
  },
  {
    title: 'Figma Organization',
    description: 'Professional design tools for your entire team. Unlimited files and version history.',
    category: 'design',
    partnerName: 'Figma',
    partnerInfo: 'The collaborative interface design tool.',
    isLocked: true,
    eligibilityConditions: 'Verified design or product teams.',
    discountValue: '40% off first year',
  },
  {
    title: 'Google Cloud for Startups',
    description: 'Up to $200,000 in Google Cloud credits plus technical support and training.',
    category: 'cloud',
    partnerName: 'Google Cloud',
    partnerInfo: 'Build, deploy, and scale with Google infrastructure.',
    isLocked: true,
    eligibilityConditions: 'Startups in eligible programs (YC, Techstars, etc.).',
    discountValue: 'Up to $200,000 credits',
  },
  {
    title: 'Segment Data Pipeline',
    description: 'Collect, clean, and activate your customer data. Essential for data-driven startups.',
    category: 'analytics',
    partnerName: 'Segment',
    partnerInfo: 'Customer data platform by Twilio.',
    isLocked: false,
    eligibilityConditions: 'Early-stage startup.',
    discountValue: 'Free Growth plan for 1 year',
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/stirring-minds-benefits');
  await Deal.deleteMany({});
  await Deal.insertMany(deals);
  console.log(`Seeded ${deals.length} deals.`);
  const existing = await User.findOne({ email: 'demo@startup.com' });
  if (!existing) {
    await User.create({ name: 'Demo User', email: 'demo@startup.com', password: 'demo123', verified: true });
    console.log('Created demo user: demo@startup.com / demo123');
  }
  await mongoose.disconnect();
}

seed().catch(console.error);
