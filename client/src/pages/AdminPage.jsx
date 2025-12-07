// src/pages/AdminPage.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Modal from 'react-modal';

Modal.setAppElement('#root'); // accessibility

export default function AdminPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'add' or 'update'
  const [currentEmployee, setCurrentEmployee] = useState(null);

  // Form state
  const [form, setForm] = useState({ name: '', username: '', password: '', position: 'Cashier' });

  const fetchEmployees = async () => {
    try {
      const res = await axios.get('/api/admin/employees');
      // support both res.data (array) and res.data.employees (object)
      setEmployees(res.data.employees || res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const openModal = (type, emp = null) => {
    setModalType(type);
    setCurrentEmployee(emp);
    // emp may be an existing employee object (for update) or a small object { position: 'Cashier' } for add
    if (emp && (emp.name || emp.username || emp.password || emp.role || emp.position)) {
      setForm({
        name: emp.name || "",
        username: emp.username || "",
        password: emp.password || "",
        position: emp.role || emp.position || "Cashier",
      });
    } else {
      setForm({ name: "", username: "", password: "", position: "Cashier" });
    }
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'add') {
        await axios.post('/api/admin/employee', form);
      } else if (modalType === 'update') {
        await axios.put(`/api/admin/employee/${currentEmployee._id}`, form);
      }
      closeModal();
      fetchEmployees();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      await axios.delete(`/api/admin/employee/${id}`);
      fetchEmployees();
    }
  };

  const handleLogout = async () => {
    await axios.post('/api/admin/logout');
    window.location.href = '/login';
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Dashboard</h2>

      {/* Employee Table */}
      <div style={{ maxHeight: '500px', overflowY: 'auto', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #000' }}>
              <th>Username</th>
              <th>Role</th>
              <th>Name</th>
              <th>Password</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(e => (
              <tr key={e._id} style={{ borderBottom: '1px solid #ccc' }}>
                <td>{e.username}</td>
                <td>{e.role}</td>
                <td>{e.name}</td>
                <td>{e.password}</td>
                <td style={{ display: 'flex', gap: '5px' }}>
                  <button onClick={() => openModal('update', e)}>Update</button>
                  <button onClick={() => handleDelete(e._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button onClick={() => openModal('add', { position: 'Cashier' })}>Add Cashier</button>
        <button onClick={() => openModal('add', { position: 'Admin' })}>Add Admin</button>
        <button onClick={() => window.location.href = '/cashier'}>Cashier View</button>
        <button onClick={handleLogout}>Log Out</button>
      </div>

      {/* Modal Form */}
      <Modal
        isOpen={modalOpen}
        onRequestClose={closeModal}
        contentLabel="Employee Form"
        style={{ content: { width: '400px', margin: 'auto', padding: 20 } }}
      >
        <h2>{modalType === 'add' ? 'Add Employee' : 'Update Employee'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="text"
            placeholder="Name"
            value={form.name}
            required
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Username"
            value={form.username}
            required
            onChange={e => setForm({ ...form, username: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            required
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
          <select
            value={form.position}
            onChange={e => setForm({ ...form, position: e.target.value })}
          >
            <option value="Admin">Admin</option>
            <option value="Cashier">Cashier</option>
          </select>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <button type="submit">Save</button>
            <button type="button" onClick={closeModal}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
