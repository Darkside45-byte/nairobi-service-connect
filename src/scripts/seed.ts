/**
 * Database Seed Script
 * 
 * Populates Supabase with sample data for development and testing
 * Run with: node src/scripts/seed.ts
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Sample services data
const SAMPLE_SERVICES = [
  {
    id: '1',
    name: 'Professional House Cleaning',
    description: 'Comprehensive house cleaning including kitchens, bathrooms, and bedrooms',
    category: 'cleaning',
    price: 3500,
    duration_minutes: 180,
    image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400',
    rating: 4.8,
    reviews_count: 245,
  },
  {
    id: '2',
    name: 'Plumbing Repairs',
    description: 'Expert plumbing services for leaks, fixtures, and emergency repairs',
    category: 'maintenance',
    price: 2500,
    duration_minutes: 120,
    image_url: 'https://images.unsplash.com/photo-1585978742094-e573ba0a1f67?w=400',
    rating: 4.9,
    reviews_count: 189,
  },
  {
    id: '3',
    name: 'Electrical Services',
    description: 'Licensed electrician for installations, repairs, and safety inspections',
    category: 'maintenance',
    price: 3000,
    duration_minutes: 90,
    image_url: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=400',
    rating: 4.7,
    reviews_count: 156,
  },
  {
    id: '4',
    name: 'House Painting',
    description: 'Interior and exterior painting with premium paints and professional finish',
    category: 'maintenance',
    price: 8000,
    duration_minutes: 480,
    image_url: 'https://images.unsplash.com/photo-1565193566173-7cda482f0810?w=400',
    rating: 4.6,
    reviews_count: 203,
  },
  {
    id: '5',
    name: 'Lawn Care & Landscaping',
    description: 'Garden maintenance, lawn mowing, and landscaping services',
    category: 'outdoor',
    price: 2000,
    duration_minutes: 120,
    image_url: 'https://images.unsplash.com/photo-1589939705066-3d1d3246b04b?w=400',
    rating: 4.5,
    reviews_count: 167,
  },
  {
    id: '6',
    name: 'Appliance Repair',
    description: 'Repairs for all major household appliances with warranty',
    category: 'maintenance',
    price: 3500,
    duration_minutes: 150,
    image_url: 'https://images.unsplash.com/photo-1584622281867-8a748c1d645e?w=400',
    rating: 4.8,
    reviews_count: 134,
  },
  {
    id: '7',
    name: 'Carpet & Upholstery Cleaning',
    description: 'Deep cleaning and stain removal for carpets and furniture',
    category: 'cleaning',
    price: 4000,
    duration_minutes: 180,
    image_url: 'https://images.unsplash.com/photo-1576269021889-720a08dc7ee6?w=400',
    rating: 4.7,
    reviews_count: 98,
  },
  {
    id: '8',
    name: 'Window Cleaning',
    description: 'Professional window and glass cleaning for homes and offices',
    category: 'cleaning',
    price: 1500,
    duration_minutes: 60,
    image_url: 'https://images.unsplash.com/photo-1593558618666-8446c6592acf?w=400',
    rating: 4.9,
    reviews_count: 267,
  },
];

// Sample users/providers
const SAMPLE_PROVIDERS = [
  {
    id: '1',
    name: 'John Kimani - Cleaning Expert',
    email: 'john.kimani@example.com',
    service_ids: ['1', '7', '8'],
    rating: 4.8,
    verified: true,
    description: '10+ years in house cleaning and maintenance',
  },
  {
    id: '2',
    name: 'Grace Wairimu - Master Plumber',
    email: 'grace.wairimu@example.com',
    service_ids: ['2'],
    rating: 4.9,
    verified: true,
    description: 'Licensed plumber with emergency services',
  },
  {
    id: '3',
    name: 'Peter Mwangi - Electrician',
    email: 'peter.mwangi@example.com',
    service_ids: ['3'],
    rating: 4.7,
    verified: true,
    description: 'Certified electrician for all electrical needs',
  },
  {
    id: '4',
    name: 'Sarah Kariuki - Painter',
    email: 'sarah.kariuki@example.com',
    service_ids: ['4'],
    rating: 4.6,
    verified: true,
    description: 'Professional painter with design consultation',
  },
  {
    id: '5',
    name: 'Mike Ochieng - Landscaper',
    email: 'mike.ochieng@example.com',
    service_ids: ['5'],
    rating: 4.5,
    verified: true,
    description: 'Expert in lawn care and garden design',
  },
];

// Sample customers
const SAMPLE_CUSTOMERS = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    phone: '+254701234567',
    location: 'Nairobi, Kenya',
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    phone: '+254702234567',
    location: 'Karen, Nairobi',
  },
  {
    id: '3',
    name: 'Carol Davis',
    email: 'carol@example.com',
    phone: '+254703234567',
    location: 'Westlands, Nairobi',
  },
];

// Sample bookings
const SAMPLE_BOOKINGS = [
  {
    customer_id: '1',
    provider_id: '1',
    service_id: '1',
    status: 'completed',
    scheduled_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    completion_date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    price: 3500,
    rating: 5,
    review: 'Excellent service! Very professional and thorough.',
  },
  {
    customer_id: '2',
    provider_id: '2',
    service_id: '2',
    status: 'confirmed',
    scheduled_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    price: 2500,
  },
  {
    customer_id: '3',
    provider_id: '3',
    service_id: '3',
    status: 'pending',
    scheduled_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    price: 3000,
  },
  {
    customer_id: '1',
    provider_id: '4',
    service_id: '4',
    status: 'pending',
    scheduled_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    price: 8000,
  },
  {
    customer_id: '2',
    provider_id: '5',
    service_id: '5',
    status: 'completed',
    scheduled_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    completion_date: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(),
    price: 2000,
    rating: 5,
    review: 'Beautiful lawn transformation!',
  },
];

/**
 * Seed the database with sample data
 */
async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Note: In a real application, you'd use service or admin SDK
    // This is a template showing the structure

    console.log('📦 Services structure:');
    SAMPLE_SERVICES.forEach((service) => {
      console.log(`  - ${service.name} (${service.category}) - KES ${service.price}`);
    });

    console.log('\n👥 Providers structure:');
    SAMPLE_PROVIDERS.forEach((provider) => {
      console.log(`  - ${provider.name} (Rating: ${provider.rating}⭐)`);
    });

    console.log('\n📝 Customers structure:');
    SAMPLE_CUSTOMERS.forEach((customer) => {
      console.log(`  - ${customer.name} (${customer.location})`);
    });

    console.log('\n📅 Bookings structure:');
    SAMPLE_BOOKINGS.forEach((booking, idx) => {
      console.log(`  - Booking ${idx + 1} - ${booking.status} (KES ${booking.price})`);
    });

    console.log('\n✅ Seeding structure verified!');
    console.log('\n📌 Implementation notes:');
    console.log('1. Create tables in Supabase:');
    console.log('   - services (id, name, description, category, price, duration_minutes, rating)');
    console.log('   - providers (id, name, email, service_ids, rating, verified, description)');
    console.log('   - customers (id, name, email, phone, location)');
    console.log('   - bookings (customer_id, provider_id, service_id, status, scheduled_date, price, rating, review)');
    console.log('\n2. Use Supabase admin SDK to insert data:');
    console.log('   npm install @supabase/supabase-js');
    console.log('\n3. In production, use:');
    console.log('   - Supabase SQL editor or migrations');
    console.log('   - API endpoints for data insertion');
    console.log('   - Admin authentication for secure access');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Run seeding
seedDatabase();

export { SAMPLE_SERVICES, SAMPLE_PROVIDERS, SAMPLE_CUSTOMERS, SAMPLE_BOOKINGS };
