import React, { useEffect, useState } from 'react';
import api from '../api.js';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function EmployeeList() {
  // api imported with global interceptors
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('f_Id');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(5);
  const [showActive, setShowActive] = useState('all');

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/api/employees', {
        params: {
          page,
          limit,
          search,
          sortField,
          sortOrder,
          active: showActive === 'all' ? undefined : showActive,
        },
      });
      setData(data.items);
      setTotal(data.totalCount ?? data.total ?? 0);
      setPages(data.pages);
    } catch (e) {
      // global interceptor handles 401 redirect
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, [page, search, sortField, sortOrder, limit, showActive]);

  function toggleSort(field) {
    if (sortField === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    else {
      setSortField(field);
      setSortOrder('asc');
    }
  }

  async function del(id) {
    if (!window.confirm('Delete employee?')) return;
    await api.delete(`/api/employees/${id}`);
    load();
  }

  return (
    <div>
      <div className="section-header">Employee List</div>
      <div
        style={{
          border: '1px solid #999',
          borderTop: 'none',
          padding: '4px 6px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#ffff00',
          fontSize: '13px',
          fontWeight: 'bold',
        }}
      >
        <span style={{ flex: 1 }}>Total Count:{total}</span>
        <Link to="/employees/create" className="btn">
          Create Employee
        </Link>
        <input
          style={{ marginLeft: 'auto' }}
          placeholder="Enter Search Keyword"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </div>
      <div className="list-controls" style={{ fontSize: '12px' }}>
        <label>
          Show:
          <select
            value={showActive}
            onChange={(e) => {
              setPage(1);
              setShowActive(e.target.value);
            }}
          >
            <option value="all">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </label>
        <label>
          Page Size:
          <select
            value={limit}
            onChange={(e) => {
              setPage(1);
              setLimit(Number(e.target.value));
            }}
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="emp-table">
          <thead>
            <tr>
              <th
                onClick={() => toggleSort('f_Id')}
                className={sortField === 'f_Id' ? 'sort-' + sortOrder : ''}
              >
                Unique Id
              </th>
              <th>Image</th>
              <th
                onClick={() => toggleSort('f_Name')}
                className={sortField === 'f_Name' ? 'sort-' + sortOrder : ''}
              >
                Name
              </th>
              <th
                onClick={() => toggleSort('f_Email')}
                className={sortField === 'f_Email' ? 'sort-' + sortOrder : ''}
              >
                Email
              </th>
              <th>Mobile</th>
              <th>Designation</th>
              <th>Gender</th>
              <th>Course</th>
              <th
                onClick={() => toggleSort('f_CreateDate')}
                className={
                  sortField === 'f_CreateDate' ? 'sort-' + sortOrder : ''
                }
              >
                Created Date
              </th>
              <th>Active</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((emp) => (
              <tr key={emp.f_Id}>
                <td>{emp.f_Id}</td>
                <td>
                  {emp.f_Image && (
                    <img
                      className="image-thumb"
                      src={`/uploads/${emp.f_Image}`}
                      alt="employee"
                      loading="lazy"
                    />
                  )}
                </td>
                <td>{emp.f_Name}</td>
                <td>{emp.f_Email}</td>
                <td>{emp.f_Mobile}</td>
                <td>{emp.f_Designation}</td>
                <td>{emp.f_Gender}</td>
                <td>{emp.f_Course?.join(',')}</td>
                <td>
                  {emp.f_CreateDate
                    ? format(new Date(emp.f_CreateDate), 'dd-MMM-yy')
                    : ''}
                </td>
                <td>{emp.f_IsActive ? 'Yes' : 'No'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Link to={`/employees/${emp.f_Id}`}>Edit</Link>
                  {' | '}
                  <button
                    style={{ background: '#d9534f' }}
                    onClick={() => del(emp.f_Id)}
                  >
                    Delete
                  </button>
                  {' | '}
                  <button
                    style={{
                      background: emp.f_IsActive ? '#5cb85c' : '#f0ad4e',
                    }}
                    onClick={async () => {
                      await api.patch(`/api/employees/${emp.f_Id}/active`);
                      load();
                    }}
                  >
                    {emp.f_IsActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan="10">No records</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <span>
          Page {page} / {pages}
        </span>
        <button disabled={page === pages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
        <span>
          Jump to:{' '}
          <input
            style={{ width: 50 }}
            value={page}
            onChange={(e) => {
              const v = Number(e.target.value) || 1;
              if (v >= 1 && v <= pages) setPage(v);
            }}
          />
        </span>
      </div>
    </div>
  );
}
