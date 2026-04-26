import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import connectDB from '@/lib/db';
import { JwtPayload } from '@/types';
import Group from '@/models/Group';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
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
    const { id: groupId } = await context.params;

    const group = await Group.findOne({ _id: groupId, 'members.userId': userId });

    if (!group) {
      return NextResponse.json({ status: 'error', message: 'Forbidden: You are not a member of this group.' }, { status: 403 });
    }

    return NextResponse.json({ status: 'success', data: { group } });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: 'Invalid token or session expired' }, { status: 401 });
  }
}