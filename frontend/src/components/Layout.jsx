import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';

export default function Layout() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'Hukum Gupta';
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  }
  return (
    <div>
      <div className="top-logo-bar">Logo</div>
      <div className="menu-bar">
        <Link to="/">Home</Link>
        <Link to="/employees">Employee List</Link>
        <Link to="/employees/create">Create Employee</Link>
        <div className="menu-right">
          {username} - <button onClick={logout}>Logout</button>
        </div>
      </div>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
