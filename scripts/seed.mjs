import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import '../models/User'; // Import for side effects (model registration)
import '../models/Group'; // Import for side effects (model registration)

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

async function seedDatabase() {
  if (!MONGODB_URI) {
    console.error('Error: MONGODB_URI is not defined in .env.local');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected...');

    const User = mongoose.model('User'); // Retrieve the registered User model
    const Group = mongoose.model('Group'); // Retrieve the registered Group model

    await User.deleteMany({});
    await Group.deleteMany({});
    console.log('Cleared existing users and groups.');

    const hashedPassword = await bcrypt.hash('Password123!', 10);

    const testUser = await User.create({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      password: hashedPassword,
    });
    console.log('Test user created:', testUser.email);

    const hashedPassword2 = await bcrypt.hash('Password456!', 10);
    const testUser2 = await User.create({
      firstName: 'Another',
      lastName: 'Member',
      email: 'member@example.com',
      password: hashedPassword2,
    });
    console.log('Second test user created:', testUser2.email);

    const hashedPassword3 = await bcrypt.hash('Password789!', 10);
    const nonMemberUser = await User.create({
      firstName: 'Non',
      lastName: 'Member',
      email: 'nonmember@example.com',
      password: hashedPassword3,
    });
    console.log('Non-member user created:', nonMemberUser.email);

    const testGroup = await Group.create({
      name: 'General Savings',
      description: 'A general purpose savings group.',
      blockchainAddress: '0x1234567890abcdef1234567890abcdef12345678',
      members: [{ userId: testUser._id, role: 'admin' }, { userId: testUser2._id, role: 'member' }],
      settings: {
        destinationPaybill: 123456,
      },
    });
    console.log('Test group created:', testGroup.name);

    console.log('\nSeed successful!');
    console.log('\n--- User 1 (Admin) ---');
    console.log('Email: test@example.com');
    console.log('Password: Password123!');

    console.log('\n--- User 2 (Member) ---');
    console.log('Email: member@example.com');
    console.log('Password: Password456!');

    console.log('\n--- User 3 (Not a Member) ---');
    console.log('Email: nonmember@example.com');
    console.log('Password: Password789!');

    console.log('\nUse this Group ID to test the BOLA fix on the dashboard:');
    console.log(testGroup._id.toString());
  } catch (error) {
    console.error('Seed failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected.');
  }
}

seedDatabase();