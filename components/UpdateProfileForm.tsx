'use client';

import { useState } from 'react';

export default function UpdateProfileForm() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    const res = await fetch('/api/users/update-profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage('Profile updated successfully!');
      setFirstName('');
      setLastName('');
    } else {
      setMessage(data.message || 'Failed to update profile.');
      setIsError(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="firstName"
          className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          First Name
        </label>
        <input
          type="text"
          id="firstName"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="block w-full rounded-md border-zinc-300 bg-zinc-50 p-2.5 text-zinc-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-white"
        />
      </div>
      <div>
        <label
          htmlFor="lastName"
          className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Last Name
        </label>
        <input
          type="text"
          id="lastName"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="block w-full rounded-md border-zinc-300 bg-zinc-50 p-2.5 text-zinc-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-white"
        />
      </div>
      {message && (
        <p className={`text-sm ${isError ? 'text-red-500' : 'text-green-500'}`}>
          {message}
        </p>
      )}
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Update
      </button>
    </form>
  );
}