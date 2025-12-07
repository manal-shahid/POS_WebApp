// src/pages/TransactionPage.jsx
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import EnterItemModal from "./EnterItemModal";

export default function TransactionPage() {
  const { type, phone } = useParams(); // Sale, Rental, Return + optional phone
  const [cart, setCart] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [addFlag, setAddFlag] = useState(true);
  const [customerPhone, setCustomerPhone] = useState(phone || "");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Recalculate total whenever cart changes
    const totalPrice = cart.reduce((sum, i) => sum + i.amount * i.price, 0);
    setTotal(totalPrice);
  }, [cart]);

  useEffect(() => {
    // If returning items, prefetch customer's previous rented items
    if (type === "Return" && customerPhone) {
      axios
        .get(`/api/transaction/rented-items/${customerPhone}`)
        .then((res) => {
          setCart(res.data.items); // expected [{itemID, itemName, amount, price}]
        })
        .catch(console.error);
    }
  }, [type, customerPhone]);

  const handleOpenModal = (add = true) => {
    setAddFlag(add);
    setModalOpen(true);
  };

  const handleEnterItem = async ({ itemID, amount }) => {
    try {
      if (addFlag) {
        // Add item to cart (check inventory via API)
        const res = await axios.get(`/api/inventory/${itemID}`);
        if (!res.data.exists) return alert("Item not found in inventory");

        const item = {
          itemID,
          itemName: res.data.name,
          amount,
          price: res.data.price,
        };

        setCart([...cart, item]);
      } else {
        // Remove item from cart
        setCart(cart.filter((i) => i.itemID !== itemID));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitTransaction = async () => {
    if (!customerPhone) {
      const phoneInput = prompt("Enter customer's phone number:");
      if (!phoneInput || phoneInput.length !== 10) return alert("Invalid phone number");
      setCustomerPhone(phoneInput);
    }

    try {
      const res = await axios.post("/api/transaction", {
        type,
        phone: customerPhone,
        items: cart,
      });
      alert(res.data.message);
      setCart([]); // clear cart after transaction
    } catch (err) {
      console.error(err);
      alert("Transaction failed");
    }
  };

  const getTotalDisplay = () =>
    type === "Return" ? `Total Price When Items Were Rented: $${total.toFixed(2)}` : `Total: $${total.toFixed(2)}`;

  return (
    <div style={{ padding: 20 }}>
      <h2>{type} Transaction</h2>

      <pre>
        {cart.map(
          (i) =>
            `${i.itemID}\t${i.itemName}\tx${i.amount}\t$${(i.amount * i.price).toFixed(2)}`
        ).join("\n")}
        {"\n"}
        {getTotalDisplay()}
      </pre>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => handleOpenModal(true)}>Add Item</button>
        <button onClick={() => handleOpenModal(false)}>Remove Item</button>
        <button onClick={handleSubmitTransaction}>Complete Transaction</button>
      </div>

      <EnterItemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleEnterItem}
        addFlag={addFlag}
      />
    </div>
  );
}
