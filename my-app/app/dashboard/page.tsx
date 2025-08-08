'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      // If no token, redirect to login
      router.push('/login');
    } else {
      setToken(storedToken);
    }
  }, [router]);
  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-green-700 mb-4">Dashboard</h1>
        {token ? (
         <>   
          <p>🔐 You are logged in! Token is stored in localStorage.</p>
          <button onClick={handleLogout} className="mt-4 bg-red-500 text-white px-4 py-2 rounded">
              Logout
            </button>
            </>
        
        ) : (
          <p>⏳ Checking login status...</p>
        )}
      </div>
    </div>
  );
}