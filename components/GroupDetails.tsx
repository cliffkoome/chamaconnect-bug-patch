'use client';

import { useState } from 'react';

export default function GroupDetails() {
  const [groupId, setGroupId] = useState('');
  const [groupData, setGroupData] = useState<any>(null);
  const [error, setError] = useState('');

  const handleFetchGroup = async () => {
    if (!groupId) {
      setError('Please enter a Group ID.');
      return;
    }
    setError('');
    setGroupData(null);

    const res = await fetch(`/api/groups/${groupId}`);
    const data = await res.json();

    if (res.ok) {
      setGroupData(data.data.group);
    } else {
      setError(data.message || 'Failed to fetch group details.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-4">
        <div className="flex-grow">
          <label
            htmlFor="groupId"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Group ID
          </label>
          <input
            type="text"
            id="groupId"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            placeholder="Enter a group ID to test access"
            className="block w-full rounded-md border-zinc-300 bg-zinc-50 p-2.5 text-zinc-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-white"
          />
        </div>
        <button
          onClick={handleFetchGroup}
          className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Fetch Group
        </button>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {groupData && (
        <div className="mt-4 rounded-lg bg-zinc-100 p-4 dark:bg-zinc-800">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Success! Group Found:
          </h3>
          <pre className="mt-2 overflow-x-auto rounded bg-zinc-200 p-3 text-sm text-zinc-800 dark:bg-black dark:text-zinc-200">
            {JSON.stringify(groupData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}