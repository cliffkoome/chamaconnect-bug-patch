import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-24 dark:bg-black">
      <div className="flex flex-col items-center gap-8 text-center">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={180}
          height={37}
          priority
        />
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          ChamaConnect Security PoC
        </h1>
        <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          This application demonstrates the frontend for the security fixes implemented.
        </p>
        <Link
          href="/dashboard"
          className="rounded-md bg-blue-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}
