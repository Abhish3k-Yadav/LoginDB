import React, { useEffect, useState } from 'react';
import api from '../api.js'; // Importing the global axios instance
import { useNavigate, useParams } from 'react-router-dom';

export default function EmployeeForm({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    designation: 'HR',
    gender: 'M',
    course: [],
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [emailChecking, setEmailChecking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    async function fetchEmp() {
      if (mode === 'edit' && id) {
        try {
          const { data: emp } = await api.get(`/api/employees/${id}`);
          setForm({
            name: emp.f_Name,
            email: emp.f_Email,
            mobile: emp.f_Mobile,
            designation: emp.f_Designation,
            gender: emp.f_Gender,
            course: emp.f_Course,
            image: null,
          });
          setExistingImage(emp.f_Image || null);
        } catch (e) {
          console.error(e);
        }
      }
    }
    fetchEmp();
  }, [mode, id]);

  function handleChange(e) {
    const { name, value, type, checked, files } = e.target;
    if (name === 'course') {
      setForm((f) => ({
        ...f,
        course: checked
          ? [...f.course, value]
          : f.course.filter((c) => c !== value),
      }));
    } else if (type === 'file') {
      const file = files[0];
      setImageError('');
      if (file) {
        const validTypes = ['image/jpeg', 'image/png'];
        if (!validTypes.includes(file.type)) {
          setImageError('Only JPG/PNG allowed');
          setForm((f) => ({ ...f, image: null }));
          setImagePreview(null);
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          setImageError('File too large (max 2MB)');
          setForm((f) => ({ ...f, image: null }));
          setImagePreview(null);
          return;
        }
        setForm((f) => ({ ...f, image: file }));
        const url = URL.createObjectURL(file);
        setImagePreview(url);
      } else {
        setForm((f) => ({ ...f, image: null }));
        setImagePreview(null);
      }
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  }

  async function checkEmailDuplicate(value) {
    if (!value) return;
    setEmailChecking(true);
    try {
      const params = { email: value };
      if (mode === 'edit' && id) params.excludeId = id;
      const { data } = await api.get('/api/employees/check-email', { params });
      setFieldErrors((fe) => ({
        ...fe,
        email: data.exists ? 'Email already exists' : undefined,
      }));
    } catch (e) {
      // ignore
    } finally {
      setEmailChecking(false);
    }
  }

  function validate() {
    const fe = {};
    if (!form.name) fe.name = 'Name required';
    if (!form.email) fe.email = 'Email required';
    else if (!/^[^@ \t\r\n]+@[^@ \t\r\n]+\.[^@ \t\r\n]+$/.test(form.email))
      fe.email = 'Invalid email';
    if (!form.mobile) fe.mobile = 'Mobile required';
    else if (!/^\d{7,15}$/.test(form.mobile)) fe.mobile = 'Invalid mobile';
    if (!form.designation) fe.designation = 'Required';
    if (!form.gender) fe.gender = 'Required';
    if (form.course.length === 0) fe.course = 'Select at least one';
    setFieldErrors(fe);
    return Object.keys(fe).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    if (fieldErrors.email) return;
    if (imageError) return;
    setError('');
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('email', form.email);
    fd.append('mobile', form.mobile);
    fd.append('designation', form.designation);
    fd.append('gender', form.gender);
    form.course.forEach((c) => fd.append('course', c));
    if (form.image) fd.append('image', form.image);
    try {
      setLoading(true);
      if (mode === 'create') {
        await api.post('/api/employees', fd);
      } else {
        await api.put(`/api/employees/${id}`, fd);
      }
      navigate('/employees');
    } catch (err) {
      const msg = err.response?.data?.message || 'Save failed';
      if (/File too large/i.test(msg) || /Only jpg\/png allowed/i.test(msg)) {
        setImageError(msg);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="section-header">
        {mode === 'create' ? 'Create Employee' : 'Employee Edit'}
      </div>
      <form onSubmit={submit} className="emp-form">
        {error && <div className="error">{error}</div>}
        <div>
          <label>Name</label>
          <input name="name" value={form.name} onChange={handleChange} />
          {fieldErrors.name && (
            <div className="error-msg">{fieldErrors.name}</div>
          )}
        </div>
        <div>
          <label>Email</label>
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            onBlur={(e) => checkEmailDuplicate(e.target.value)}
          />
          {emailChecking && <div style={{ fontSize: 12 }}>Checking...</div>}
          {fieldErrors.email && (
            <div className="error-msg">{fieldErrors.email}</div>
          )}
        </div>
        <div>
          <label>Mobile</label>
          <input name="mobile" value={form.mobile} onChange={handleChange} />
          {fieldErrors.mobile && (
            <div className="error-msg">{fieldErrors.mobile}</div>
          )}
        </div>
        <div>
          <label>Designation</label>
          <select
            name="designation"
            value={form.designation}
            onChange={handleChange}
          >
            <option value="HR">HR</option>
            <option value="Manager">Manager</option>
            <option value="Sales">Sales</option>
          </select>
          {fieldErrors.designation && (
            <div className="error-msg">{fieldErrors.designation}</div>
          )}
        </div>
        <div>
          <label>Gender</label>
          <label>
            <input
              type="radio"
              name="gender"
              value="M"
              checked={form.gender === 'M'}
              onChange={handleChange}
            />{' '}
            M
          </label>
          <label>
            <input
              type="radio"
              name="gender"
              value="F"
              checked={form.gender === 'F'}
              onChange={handleChange}
            />{' '}
            F
          </label>
          {fieldErrors.gender && (
            <div className="error-msg">{fieldErrors.gender}</div>
          )}
        </div>
        <div>
          <label>Course</label>
          {['MCA', 'BCA', 'BSC'].map((c) => (
            <label key={c}>
              <input
                type="checkbox"
                name="course"
                value={c}
                checked={form.course.includes(c)}
                onChange={handleChange}
              />{' '}
              {c}
            </label>
          ))}
          {fieldErrors.course && (
            <div className="error-msg">{fieldErrors.course}</div>
          )}
        </div>
        <div>
          <label>Image Upload</label>
          <input
            type="file"
            name="image"
            accept="image/png,image/jpeg"
            onChange={handleChange}
          />
          {existingImage && !imagePreview && (
            <div style={{ fontSize: 12 }}>
              Current:{' '}
              <img
                src={`/uploads/${existingImage}`}
                alt="current"
                style={{ height: 50 }}
              />
              <div>(Leave blank to keep existing)</div>
            </div>
          )}
          {imagePreview && (
            <div style={{ fontSize: 12 }}>
              Preview:{' '}
              <img src={imagePreview} alt="preview" style={{ height: 50 }} />
            </div>
          )}
          {imageError && <div className="error-msg">{imageError}</div>}
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : mode === 'create' ? 'Submit' : 'Update'}
        </button>
      </form>
    </div>
  );
}
