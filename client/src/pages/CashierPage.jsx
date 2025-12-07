// src/pages/CashierPage.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Modal from 'react-modal';

Modal.setAppElement('#root');

export default function CashierPage() {
  const [showTempModal, setShowTempModal] = useState(false);
  const [tempPhone, setTempPhone] = useState('');
  const [tempOperation, setTempOperation] = useState('');

  useEffect(() => {
    const checkTempTransaction = async () => {
      try {
        const res = await axios.get('/api/cashier/transaction/temp');
        if (res.data.hasTemp) {
          setShowTempModal(true);
          setTempOperation(res.data.operation || 'Sale'); // default operation
        }
      } catch (err) {
        console.error(err);
      }
    };
    checkTempTransaction();
  }, []);

  const continueTransaction = async () => {
    if (tempPhone.length !== 10 || isNaN(tempPhone)) {
      alert('Invalid phone number. Enter a 10-digit number.');
      return;
    }

    try {
      // Check customer
      const custRes = await axios.get(`/api/cashier/customer/${tempPhone}`);
      if (!custRes.data.exists) {
        const createRes = await axios.post('/api/cashier/customer', { phone: tempPhone });
        alert(createRes.data.message);
      }

      // Continue transaction
      const transRes = await axios.post('/api/cashier/transaction/continue', { phone: tempPhone });
      alert(`Continuing ${transRes.data.operation} transaction for phone ${tempPhone}`);
      window.location.href = `/transaction/${transRes.data.operation}/${tempPhone}`;
    } catch (err) {
      console.error(err);
    }
  };

  const handleAction = (type) => {
    window.location.href = `/transaction/${type}`;
  };

  const handleLogout = async () => {
    await axios.post('/api/cashier/logout');
    window.location.href = '/login';
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Cashier Dashboard</h2>

      {/* Transaction Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 400, margin: 'auto' }}>
        <button style={{ height: 80, fontSize: 20 }} onClick={() => handleAction('Sale')}>Sale</button>
        <button style={{ height: 80, fontSize: 20 }} onClick={() => handleAction('Rental')}>Rental</button>
        <button style={{ height: 80, fontSize: 20 }} onClick={() => handleAction('Return')}>Returns</button>
        <button style={{ height: 80, fontSize: 20, background: '#f44336', color: '#fff' }} onClick={handleLogout}>Log Out</button>
      </div>

      {/* Unfinished Transaction Modal */}
      <Modal
        isOpen={showTempModal}
        onRequestClose={() => setShowTempModal(false)}
        contentLabel="Continue Transaction"
        style={{ content: { width: '400px', margin: 'auto', padding: 20 } }}
      >
        <h2>Unfinished Transaction Found</h2>
        <p>Would you like to continue the unfinished transaction?</p>
        <input
          type="text"
          placeholder="Enter customer's phone number"
          value={tempPhone}
          onChange={(e) => setTempPhone(e.target.value)}
          style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button onClick={continueTransaction}>Continue</button>
          <button onClick={() => setShowTempModal(false)}>Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
