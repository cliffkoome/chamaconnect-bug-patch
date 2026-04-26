import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { JwtPayload } from '@/types';
import UpdateProfileForm from '@/components/UpdateProfileForm';
import GroupDetails from '@/components/GroupDetails';
import LogoutButton from '@/components/LogoutButton';

async function getUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JwtPayload;
  } catch (e) {
    return null;
  }
}

export default async function DashboardPage() {
  const user = await getUser();

  if (!user) {
    return <p>Redirecting...</p>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          ChamaConnect Dashboard
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">{user.email}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="flex-1 p-6 md:p-10">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Update Profile
            </h2>
            <p className="mb-6 text-zinc-600 dark:text-zinc-400">
              This form demonstrates a fix for Mass Assignment. Only First Name and Last Name can be updated.
            </p>
            <UpdateProfileForm />
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              View Group Details
            </h2>
            <p className="mb-6 text-zinc-600 dark:text-zinc-400">
              This demonstrates a fix for Broken Object Level Authorization (BOLA). You can only view groups you are a member of.
            </p>
            <GroupDetails />
          </div>
        </div>
      </main>
    </div>
  );
}