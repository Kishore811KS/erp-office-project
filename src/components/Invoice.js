// InvoiceApp.js
import React, { useState, useEffect } from "react";
import { FaPrint, FaEdit, FaTimes } from "react-icons/fa";
import axios from "axios";

const InvoiceApp = () => {
  const [invoices, setInvoices] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState(null);

const loggedInUser = localStorage.getItem("user_name");


const [invoiceData, setInvoiceData] = useState({
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  customerAddress: "",
  employeeName: "",
  items: [{ name: "", quantity: 1, price: 0 }],
  createdBy: loggedInUser?.username || "Unknown", // Fetches logged-in username
});


  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/invoices");
      setInvoices(res.data);
    } catch (err) {
      console.error("Error fetching invoices:", err);
    }
  };

  const handleChange = (e, index, field) => {
    if (field) {
      const newItems = [...invoiceData.items];
      newItems[index][field] = e.target.value;
      setInvoiceData({ ...invoiceData, items: newItems });
    } else {
      setInvoiceData({ ...invoiceData, [e.target.name]: e.target.value });
    }
  };

  const addItem = () => {
    setInvoiceData({
      ...invoiceData,
      items: [...invoiceData.items, { name: "", quantity: 1, price: 0 }],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      customer_name: invoiceData.customerName,
      customer_phone: invoiceData.customerPhone,
      customer_email: invoiceData.customerEmail,
      customer_address: invoiceData.customerAddress,
      employee_name: invoiceData.employeeName,
      created_by: invoiceData.createdBy,
      items: invoiceData.items.map((item) => ({
        item_name: item.name,
        quantity: Number(item.quantity),
        price: Number(item.price),
        total: Number(item.quantity) * Number(item.price),
      })),
    };

    try {
      if (editingInvoiceId) {
        await axios.put(`http://localhost:5000/api/invoices/${editingInvoiceId}`, payload);
      } else {
        await axios.post("http://localhost:5000/api/invoices", payload);
      }
      fetchInvoices();
      resetForm();
    } catch (err) {
      console.error("Error saving invoice:", err);
    }
  };

  const resetForm = () => {
    setInvoiceData({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      customerAddress: "",
      employeeName: "",
      items: [{ name: "", quantity: 1, price: 0 }],
      createdBy: localStorage.getItem("loggedInUser") || "Unknown",
    });
    setFormVisible(false);
    setEditingInvoiceId(null);
  };

  const handleEdit = (invoice) => {
    setInvoiceData({
      customerName: invoice.customer_name,
      customerPhone: invoice.customer_phone,
      customerEmail: invoice.customer_email,
      customerAddress: invoice.customer_address,
      employeeName: invoice.employee_name,
      createdBy: invoice.created_by,
      items: invoice.items.map((item) => ({
        name: item.item_name,
        quantity: item.quantity,
        price: item.price,
      })),
    });
    setEditingInvoiceId(invoice.id);
    setFormVisible(true);
  };

  const handlePrint = (invoice) => {
    const content = `
      <h2>Invoice</h2>
      <p><strong>Customer:</strong> ${invoice.customer_name}</p>
      <p><strong>Email:</strong> ${invoice.customer_email}</p>
      <p><strong>Phone:</strong> ${invoice.customer_phone}</p>
      <p><strong>Address:</strong> ${invoice.customer_address}</p>
      <p><strong>Employee:</strong> ${invoice.employee_name}</p>
      <p><strong>Created By:</strong> ${invoice.created_by}</p>
      <table border="1" cellspacing="0" cellpadding="5" style="width:100%">
        <tr><th>Item</th><th>Quantity</th><th>Price</th><th>Total</th></tr>
        ${invoice.items
          .map(
            (item) =>
              `<tr><td>${item.item_name}</td><td>${item.quantity}</td><td>${item.price}</td><td>${item.total}</td></tr>`
          )
          .join("")}
      </table>
    `;
    const newWindow = window.open("", "_blank");
    newWindow.document.write(content);
    newWindow.document.close();
    newWindow.print();
  };

  const totalAmount = invoiceData.items.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.price),
    0
  );

  return (
    <div style={{ fontFamily: "Arial", padding: "20px", backgroundColor: "#f4f4f4" }}>
      <h1 style={{ textAlign: "center", color: "#333" }}>Invoice Manager</h1>

      <button
        onClick={() => setFormVisible(true)}
        style={{
          padding: "10px 20px",
          margin: "10px 0",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        + Create Invoice
      </button>

      {formVisible && (
        <div style={{
          position: "fixed",
          top: "10%",
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "#fff",
          padding: "30px",
          borderRadius: "10px",
          boxShadow: "0 0 15px rgba(0,0,0,0.2)",
          width: "90%",
          maxWidth: "700px",
          zIndex: 1000
        }}>
          <button
            onClick={resetForm}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              background: "none",
              border: "none",
              fontSize: "20px",
              cursor: "pointer"
            }}
          >
            <FaTimes />
          </button>

          <form onSubmit={handleSubmit}>
            <h3>Customer Details</h3>
            <input type="text" name="customerName" placeholder="Customer Name" value={invoiceData.customerName} onChange={handleChange} required style={{ width: "48%", margin: "1%", padding: "10px" }} />
            <input type="text" name="customerPhone" placeholder="Customer Phone" value={invoiceData.customerPhone} onChange={handleChange} required style={{ width: "48%", margin: "1%", padding: "10px" }} />
            <input type="email" name="customerEmail" placeholder="Customer Email" value={invoiceData.customerEmail} onChange={handleChange} required style={{ width: "48%", margin: "1%", padding: "10px" }} />
            <input type="text" name="customerAddress" placeholder="Customer Address" value={invoiceData.customerAddress} onChange={handleChange} required style={{ width: "48%", margin: "1%", padding: "10px" }} />
            <input type="text" name="employeeName" placeholder="Employee Name" value={invoiceData.employeeName} onChange={handleChange} required style={{ width: "48%", margin: "1%", padding: "10px" }} />

            <h3>Invoice Items</h3>
            {invoiceData.items.map((item, idx) => (
              <div key={idx}>
                <input type="text" placeholder="Item Name" value={item.name} onChange={(e) => handleChange(e, idx, "name")} style={{ width: "30%", margin: "1%", padding: "10px" }} />
                <input type="number" placeholder="Quantity" value={item.quantity} onChange={(e) => handleChange(e, idx, "quantity")} style={{ width: "20%", margin: "1%", padding: "10px" }} />
                <input type="number" placeholder="Price" value={item.price} onChange={(e) => handleChange(e, idx, "price")} style={{ width: "20%", margin: "1%", padding: "10px" }} />
              </div>
            ))}
            <button type="button" onClick={addItem} style={{ margin: "10px 0", backgroundColor: "#007bff", color: "#fff", padding: "8px 16px", border: "none", cursor: "pointer", borderRadius: "4px" }}>+ Add Item</button>

            <h4 style={{ marginTop: "10px" }}>Total: ₹{totalAmount.toFixed(2)}</h4>

            <button type="submit" style={{ padding: "10px 20px", backgroundColor: "#17a2b8", color: "#fff", border: "none", marginRight: "10px", cursor: "pointer" }}>{editingInvoiceId ? "Update Invoice" : "Save Invoice"}</button>
            <button type="button" onClick={resetForm} style={{ padding: "10px 20px", backgroundColor: "#6c757d", color: "#fff", border: "none", cursor: "pointer" }}>Cancel</button>
          </form>
        </div>
      )}

      <table style={{ width: "100%", borderCollapse: "collapse", backgroundColor: "#fff", marginTop: "20px" }}>
        <thead>
          <tr style={{ backgroundColor: "#007bff", color: "white" }}>
            <th>Customer</th>
            <th>Email</th>
            <th>Employee</th>
            <th>Total</th>
            <th>Created By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv, index) => (
            <tr key={inv.id} style={{ textAlign: "center", borderBottom: "1px solid #ccc" }}>
              <td>{inv.customer_name}</td>
              <td>{inv.customer_email}</td>
              <td>{inv.employee_name}</td>
              <td>₹{inv.items.reduce((sum, i) => sum + i.total, 0)}</td>
              <td>{inv.created_by}</td>
              <td>
                <button onClick={() => handleEdit(inv)} style={{ background: "none", border: "none", cursor: "pointer", color: "#007bff", fontSize: "16px" }} title="Edit"><FaEdit /></button>
                <button onClick={() => handlePrint(inv)} style={{ background: "none", border: "none", cursor: "pointer", color: "#28a745", fontSize: "16px", marginLeft: "10px" }} title="Print"><FaPrint /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceApp;