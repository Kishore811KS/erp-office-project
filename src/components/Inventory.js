import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash } from "react-icons/fa";

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({
    item_name: "",
    quantity: "",
    price: "",
    description: "",
    category: "",
    supplier: "",
  });
  const [editingId, setEditingId] = useState(null);

  const API = "http://localhost:5000/api/inventory";

  const fetchItems = async () => {
    const response = await axios.get(API);
    setItems(response.data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await axios.put(`${API}/${editingId}`, formData);
      setEditingId(null);
    } else {
      await axios.post(API, formData);
    }
    setFormData({
      item_name: "",
      quantity: "",
      price: "",
      description: "",
      category: "",
      supplier: "",
    });
    fetchItems();
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item.id);
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/${id}`);
    fetchItems();
  };

  const containerStyle = {
    padding: "2rem",
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#f9f9f9",
    minHeight: "100vh",
  };

  const formStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1rem",
    marginBottom: "2rem",
  };

  const inputStyle = {
    padding: "0.5rem",
    borderRadius: "5px",
    border: "1px solid #ccc",
  };

  const buttonStyle = {
    padding: "0.5rem 1rem",
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginTop: "0.5rem",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const thtdStyle = {
    border: "1px solid #ddd",
    padding: "0.75rem",
    textAlign: "left",
  };

  const actionBtn = {
    cursor: "pointer",
    marginRight: "0.5rem",
    color: "#007bff",
  };

  return (
    <div style={containerStyle}>
      <h2>Inventory Management</h2>
      <form onSubmit={handleSubmit} style={formStyle}>
        <input
          style={inputStyle}
          name="item_name"
          value={formData.item_name}
          onChange={handleChange}
          placeholder="Item Name"
          required
        />
        <input
          style={inputStyle}
          name="quantity"
          type="number"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="Quantity"
          required
        />
        <input
          style={inputStyle}
          name="price"
          type="number"
          value={formData.price}
          onChange={handleChange}
          placeholder="Price"
          required
        />
        <input
          style={inputStyle}
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Description"
        />
        <input
          style={inputStyle}
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="Category"
        />
        <input
          style={inputStyle}
          name="supplier"
          value={formData.supplier}
          onChange={handleChange}
          placeholder="Supplier"
        />
        <button style={buttonStyle} type="submit">
          {editingId ? "Update" : "Add"}
        </button>
      </form>

      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thtdStyle}>Item Name</th>
            <th style={thtdStyle}>Qty</th>
            <th style={thtdStyle}>Price</th>
            <th style={thtdStyle}>Description</th>
            <th style={thtdStyle}>Category</th>
            <th style={thtdStyle}>Supplier</th>
            <th style={thtdStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td style={thtdStyle}>{item.item_name}</td>
              <td style={thtdStyle}>{item.quantity}</td>
              <td style={thtdStyle}>₹{item.price}</td>
              <td style={thtdStyle}>{item.description}</td>
              <td style={thtdStyle}>{item.category}</td>
              <td style={thtdStyle}>{item.supplier}</td>
              <td style={thtdStyle}>
                <FaEdit
                  style={actionBtn}
                  onClick={() => handleEdit(item)}
                  title="Edit"
                />
                <FaTrash
                  style={{ ...actionBtn, color: "red" }}
                  onClick={() => handleDelete(item.id)}
                  title="Delete"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Inventory;
