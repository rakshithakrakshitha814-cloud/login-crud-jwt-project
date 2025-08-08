'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ItemsPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const startEditing = (item: any) => {
    setEditingItemId(item._id);
    setEditName(item.name);
    setEditDescription(item.description);
  };

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const handleUpdate = async (e: React.FormEvent) => {
  e.preventDefault();

  await fetch(`http://localhost:5000/api/items/${editingItemId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: editName,
      description: editDescription,
    }),
  });

  // Reset editing state
  setEditingItemId(null);
  setEditName('');
  setEditDescription('');

  // Reload items from server
  fetchItems();
};

  // 🔃 Load all items
  const fetchItems = async () => {
    try{
    const res = await fetch('http://localhost:5000/api/items', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    console.log('Fetched items:',data);
    console.log('🔥 API raw response:', data);
    console.log('🧪 Type of response:', typeof data);

    // ✅ Fix: only set if data is a valid array
    if (Array.isArray(data)) {
      setItems(data);
    } else {
      console.error('❌ Expected array but got:', data);
      setItems([]); // fallback to prevent crash
    }

  } catch (err) {
    console.error('❌ Fetch failed:', err);
    setItems([]); // fallback in case of error
  }
};
  useEffect(() => {
    if (!token) {
      router.push('/login');
    } else {
      fetchItems();
    }
  }, []);

  // ➕ Add new item
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('http://localhost:5000/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, description }),
    });
    setName('');
    setDescription('');
    fetchItems();
  };

  // ❌ Delete item
  const handleDelete = async (id: string) => {
    await fetch(`http://localhost:5000/api/items/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    fetchItems();
  };

  return (
    <div className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">📋 Your Items</h1>

      <form onSubmit={handleAdd} className="mb-6">
        <input
          type="text"
          placeholder="Item name"
          className="border px-2 py-1 mr-2"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description"
          className="border px-2 py-1 mr-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-1 rounded">
          Add
        </button>
      </form>

      <ul>
  {items.map((item: any) => (
    <li key={item._id} className="mb-2 border-b pb-2">
      {editingItemId === item._id ? (
        <form onSubmit={handleUpdate} className="mb-2">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="border px-2 py-1 mr-2"
          />
          <input
            type="text"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="border px-2 py-1 mr-2"
          />
          <button
            type="submit"
            className="bg-green-500 text-white px-2 py-1 mr-2 rounded"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditingItemId(null)}
            className="text-gray-500 underline"
          >
            Cancel
          </button>
        </form>
      ) : (
        <div className="flex justify-between items-center">
          <div>
            <strong>{item.name}</strong>: {item.description}
          </div>
          <div className="space-x-2">
            <button
              onClick={() => startEditing(item)}
              className="text-blue-500 underline"
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(item._id)}
              className="text-red-500 underline"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  ))}
</ul>
</div>
  );
}