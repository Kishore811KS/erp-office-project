import React, { useState, useEffect } from "react";
import { FaEdit, FaPrint, FaPlus, FaTrash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = "http://localhost:5000/api/quotations";

const Quotation = () => {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [quotations, setQuotations] = useState([]);

  const [quotationData, setQuotationData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    customerAddress: "",
    employeeName: "",
    items: [{ name: "", quantity: 1, price: 0 }],
    createdBy: localStorage.getItem("user_name") || "Unknown",
  });

useEffect(() => {
  fetch(API_URL)
    .then((res) => res.json())
    .then((data) => {
      const formatted = data.map((q) => ({
        id: q.id,
        customerName: q.customer_name,
        customerPhone: q.phone_number,
        customerEmail: q.email,
        customerAddress: q.address,
        employeeName: "", // Optional UI use
        createdBy: q.created_by,
        items: q.items.map((item) => ({
          name: item.item_name,
          quantity: item.quantity,
          price: item.price,
        })),
      }));
      setQuotations(formatted);
    })
    .catch((err) => toast.error("Failed to load quotations"));
}, []);

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...quotationData.items];
    updatedItems[index][field] = value;
    setQuotationData({ ...quotationData, items: updatedItems });
  };

  const addItem = () => {
    setQuotationData({
      ...quotationData,
      items: [...quotationData.items, { name: "", quantity: 1, price: 0 }],
    });
  };

  const removeItem = (index) => {
    const updatedItems = [...quotationData.items];
    updatedItems.splice(index, 1);
    setQuotationData({ ...quotationData, items: updatedItems });
  };

const handleSave = async () => {
  const method = editId ? "PUT" : "POST";
  const url = editId ? `${API_URL}/${editId}` : API_URL;

  const payload = {
    customer_name: quotationData.customerName,
    phone_number: quotationData.customerPhone,
    email: quotationData.customerEmail,
    address: quotationData.customerAddress,
    created_by: quotationData.createdBy,
    description: "",
    items: quotationData.items.map((item) => ({
      item_name: item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.quantity * item.price,
    })),
  };

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Failed to save");

    const msg = editId ? "Updated" : "Saved";
    toast.success(`Quotation ${msg} successfully`);

    // Refresh list
    const updated = await fetch(API_URL).then((r) => r.json());
    const formatted = updated.map((q) => ({
      id: q.id,
      customerName: q.customer_name,
      customerPhone: q.phone_number,
      customerEmail: q.email,
      customerAddress: q.address,
      employeeName: "",
      createdBy: q.created_by,
      items: q.items.map((item) => ({
        name: item.item_name,
        quantity: item.quantity,
        price: item.price,
      })),
    }));
    setQuotations(formatted);

    // Reset form
    setQuotationData({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerAddress: "",
      employeeName: "",
      items: [{ name: "", quantity: 1, price: 0 }],
      createdBy: localStorage.getItem("user_name") || "Unknown",
    });
    setEditId(null);
    setShowForm(false);
  } catch (err) {
    toast.error("Failed to save quotation");
  }
};

  const handleEdit = (index) => {
    const q = quotations[index];
    setQuotationData(q);
    setEditId(q.id);
    setShowForm(true);
    toast.info("Quotation ready for editing");
  };

  const handlePrint = (data) => {
    const itemsRows = data.items
      .map(
        (item) =>
          `<tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${item.name}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${item.quantity}</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right;">$${item.price}</td>
          </tr>`
      )
      .join("");

    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            h2 { text-align: center; margin-bottom: 40px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; }
            th { background-color: #f2f2f2; }
            .info p { margin: 4px 0; }
            .footer { margin-top: 40px; font-size: 12px; text-align: center; color: #888; }
          </style>
        </head>
        <body>
          <h2>Quotation</h2>
          <div class="info">
            <p><strong>Customer Name:</strong> ${data.customerName}</p>
            <p><strong>Phone:</strong> ${data.customerPhone}</p>
            <p><strong>Email:</strong> ${data.customerEmail}</p>
            <p><strong>Address:</strong> ${data.customerAddress}</p>
            <p><strong>Employee:</strong> ${data.employeeName}</p>
            <p><strong>Created By:</strong> ${data.createdBy}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Price ($)</th>
              </tr>
            </thead>
            <tbody>${itemsRows}</tbody>
          </table>
          <div class="footer">
            <p>Thank you for choosing us!</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "", "height=600,width=800");
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <h1 style={{ textAlign: "center" }}>Quotation Manager</h1>
      <button
        onClick={() => {
          setQuotationData({
            customerName: "",
            customerPhone: "",
            customerEmail: "",
            customerAddress: "",
            employeeName: "",
            items: [{ name: "", quantity: 1, price: 0 }],
            createdBy: localStorage.getItem("user_name") || "Unknown",
          });
          setEditId(null);
          setShowForm(true);
        }}
        style={{
          padding: "10px 20px",
          backgroundColor: "#4CAF50",
          color: "white",
          border: "none",
          marginBottom: "20px",
          cursor: "pointer",
        }}
      >
        + New Quotation
      </button>

      {showForm && (
        <div
          style={{
            position: "fixed",
            top: "5%",
            left: "10%",
            width: "80%",
            height: "85%",
            backgroundColor: "#fff",
            border: "2px solid #333",
            borderRadius: "10px",
            padding: "20px",
            overflowY: "scroll",
            zIndex: 1000,
          }}
        >
          <h2>New Quotation</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <input
              placeholder="Customer Name"
              value={quotationData.customerName}
              onChange={(e) => setQuotationData({ ...quotationData, customerName: e.target.value })}
              style={{ padding: "8px" }}
            />
            <input
              placeholder="Customer Phone"
              value={quotationData.customerPhone}
              onChange={(e) => setQuotationData({ ...quotationData, customerPhone: e.target.value })}
              style={{ padding: "8px" }}
            />
            <input
              placeholder="Customer Email"
              value={quotationData.customerEmail}
              onChange={(e) => setQuotationData({ ...quotationData, customerEmail: e.target.value })}
              style={{ padding: "8px" }}
            />
            <input
              placeholder="Customer Address"
              value={quotationData.customerAddress}
              onChange={(e) => setQuotationData({ ...quotationData, customerAddress: e.target.value })}
              style={{ padding: "8px" }}
            />
            <input
              placeholder="Employee Name"
              value={quotationData.employeeName}
              onChange={(e) => setQuotationData({ ...quotationData, employeeName: e.target.value })}
              style={{ padding: "8px" }}
            />
          </div>

          <h3 style={{ marginTop: "20px" }}>Items</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #ccc" }}>
                <th>Item Name</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {quotationData.items.map((item, index) => (
                <tr key={index}>
                  <td>
                    <input
                      value={item.name}
                      onChange={(e) => handleItemChange(index, "name", e.target.value)}
                      style={{ padding: "6px", width: "100%" }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                      style={{ padding: "6px", width: "100%" }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) => handleItemChange(index, "price", e.target.value)}
                      style={{ padding: "6px", width: "100%" }}
                    />
                  </td>
                  <td>
                    <FaTrash
                      onClick={() => removeItem(index)}
                      style={{ color: "red", cursor: "pointer" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            onClick={addItem}
            style={{
              marginTop: "10px",
              padding: "6px 12px",
              backgroundColor: "#2196F3",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            <FaPlus /> Add Item
          </button>

          <div style={{ marginTop: "20px" }}>
            <button
              onClick={handleSave}
              style={{
                padding: "10px 20px",
                backgroundColor: "#4CAF50",
                color: "white",
                border: "none",
                marginRight: "10px",
              }}
            >
              {editId ? "Update Quotation" : "Save Quotation"}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setEditId(null);
              }}
              style={{
                padding: "10px 20px",
                backgroundColor: "#f44336",
                color: "white",
                border: "none",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <h2>Saved Quotations</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #000" }}>
            <th>Customer</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Created By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {quotations.map((q, index) => (
            <tr key={index}>
              <td>{q.customerName}</td>
              <td>{q.customerPhone}</td>
              <td>{q.customerEmail}</td>
              <td>{q.createdBy}</td>
              <td>
                <FaPrint
                  style={{ color: "green", cursor: "pointer", marginRight: "10px" }}
                  onClick={() => handlePrint(q)}
                />
                <FaEdit
                  style={{ color: "blue", cursor: "pointer" }}
                  onClick={() => handleEdit(index)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Quotation;
