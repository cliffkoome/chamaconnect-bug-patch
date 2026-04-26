import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectDB from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  await connectDB();

  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ status: 'error', message: 'Email and password are required' }, { status: 400 });
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !user.password) {
    return NextResponse.json({ status: 'error', message: 'Invalid credentials' }, { status: 401 });
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);

  if (!isPasswordMatch) {
    return NextResponse.json({ status: 'error', message: 'Invalid credentials' }, { status: 401 });
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in the environment variables.');
  }

  const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
    expiresIn: '15m',
  });

  const response = NextResponse.json({ status: 'success', data: { message: 'Logged in successfully' } });

  response.cookies.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 900, // 15 minutes
    path: '/',
  });

  return response;
}