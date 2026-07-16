import React, { useState } from "react";
import axios from "axios";
import "./AddExpenseModal.css";

const AddExpenseModal = ({ isOpen, onClose, onSave, loading = false }) => {
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category: "Food",
    paymentType: "Cash",
  });
  const [errors, setErrors] = useState({});
  const [attachments, setAttachments] = useState([]); // uploaded files
  const [filePreview, setFilePreview] = useState(null);

  const categories = [
    "Food", "Transportation", "Entertainment", "Healthcare",
    "Shopping", "Bills", "Education", "Travel", "Other"
  ];

  const paymentTypes = ["Cash", "Online"];

  const validateForm = () => {
    const newErrors = {};
    if (!formData.description.trim()) newErrors.description = "Please enter description";
    if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = "Please enter valid amount";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = err => reject(err);
  });

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const base64Image = await toBase64(file);
    const type = formData.paymentType === "Cash" ? "bill" : "transaction_screenshot";

    try {
      const res = await axios.post(
        "http://localhost:8080/api/attachments/upload",
        { type, base64Image },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      setAttachments(prev => [...prev, res.data.attachment]);
      setFilePreview(base64Image);
      alert("File uploaded successfully!");
    } catch (err) {
      console.error("Failed to upload attachment:", err.response?.data || err.message);
      alert("Failed to upload attachment");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      // Save expense
      const expenseData = {
        description: formData.description.trim(),
        amount: parseFloat(formData.amount),
        category: formData.category,
        paymentType: formData.paymentType,
      };

      const savedExpense = await onSave(expenseData);

      // Link attachments uploaded before
      if (attachments.length) {
        const attachmentIds = attachments.map(a => a._id);
        await axios.put(
          `http://localhost:8080/api/attachments/link/${savedExpense._id}`,
          { attachmentIds },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
      }

      onClose();
      alert("Expense and attachments saved successfully!");
    } catch (err) {
      console.error("Failed to save expense or link attachments:", err.response?.data || err.message);
      alert("Failed to save expense and attachments.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content expense-modal">
        <h2>Add New Expense</h2>

        <form onSubmit={handleSubmit} className="expense-form">
          <div className="form-group">
            <label>Description *</label>
            <input type="text" value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
            {errors.description && <span className="error-text">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label>Amount *</label>
            <input type="number" value={formData.amount}
              onChange={e => setFormData({ ...formData, amount: e.target.value })}
            />
            {errors.amount && <span className="error-text">{errors.amount}</span>}
          </div>

          <div className="form-group">
            <label>Category</label>
            <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
              {categories.map(cat => <option key={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Payment Type</label>
            <select value={formData.paymentType} onChange={e => setFormData({ ...formData, paymentType: e.target.value })}>
              {paymentTypes.map(pt => <option key={pt}>{pt}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>{formData.paymentType === "Cash" ? "Upload Bill" : "Upload Transaction Screenshot"}</label>
            <input type="file" accept="image/*" onChange={handleFileChange} />
            {filePreview && <img src={filePreview} alt="Preview" style={{ maxWidth: "200px", marginTop: "10px" }} />}
          </div>

          <button type="submit" className="btn-primary">{loading ? "Adding..." : "Add Expense"}</button><br></br>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
        </form>
      </div>
    </div>
  );
};

export default AddExpenseModal;
