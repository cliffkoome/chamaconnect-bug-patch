import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import connectDB from '@/lib/db';
import { JwtPayload } from '@/types';
import User, { IUser } from '@/models/User';

export async function PATCH(request: NextRequest) {
  await connectDB();

  const token = request.cookies.get('auth_token')?.value;

  if (!token) {
    return NextResponse.json({ status: 'error', message: 'Unauthorized' }, { status: 401 });
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined');
  }

  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const userId = (payload as unknown as JwtPayload).id;

    const { firstName, lastName } = await request.json();
    const updateData: Partial<IUser> = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true })
      .select('-otpMessages -password -blockchainAddress');

    return NextResponse.json({ status: 'success', data: { user: updatedUser } });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: 'Invalid token or session expired' }, { status: 401 });
  }
}