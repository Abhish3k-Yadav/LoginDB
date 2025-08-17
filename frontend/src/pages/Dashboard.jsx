import React, { useEffect, useState } from 'react';

export default function Dashboard() {
  const [username, setUsername] = useState('');
  useEffect(() => {
    const u = localStorage.getItem('username');
    if (u) setUsername(u);
  }, []);
  return (
    <div>
      <div className="section-header">Dashboard</div>
      <div
        style={{
          border: '1px solid #999',
          borderTop: 'none',
          padding: '30px',
          textAlign: 'center',
          fontWeight: 'bold',
        }}
      >
        Welcome {username ? username : 'Admin'} Panel
      </div>
    </div>
  );
}
