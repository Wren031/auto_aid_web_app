// components/AddMechanicForm.jsx
import React from "react";

export default function AddMechanicForm({
  form,
  updateField,
  handleFileChange,
  resetForm,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 20,
        alignItems: "start",
      }}
    >
      {/* LEFT COLUMN */}
      <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        
        {/* ✅ Image Preview */}
        <div
          style={{
            width: 100,
            height: 100,
            backgroundColor: "#eee",
            borderRadius: 8,
            overflow: "hidden",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {form.photo ? (
            <img
              src={form.photo}
              alt="preview"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span style={{ fontSize: 40 }}>👤</span>
          )}
        </div>

        {/* ✅ Choose File Input */}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleFileChange(e.target.files[0])}
          style={{ marginBottom: 20 }}
        />

        {/* LEFT INPUTS */}
        {[
          ["email", "Email", "email"],
          ["username", "Username", "text"],
          ["password", "Password", "password"],
          ["firstName", "First Name", "text"],
        ].map(([key, label, type]) => (
          <div key={key}>
            <label style={{ fontWeight: "bold" }}>{label}</label>
            <input
              type={type}
              value={form[key]}
              placeholder={`Enter ${label}`}
              onChange={(e) => updateField(key, e.target.value)}
              style={{
                padding: 8,
                border: "1px solid #ccc",
                borderRadius: 4,
                width: "100%",
              }}
            />
          </div>
        ))}
      </div>

      {/* RIGHT COLUMN */}
      <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        {[
          ["service", "Service"],
          ["gender", "Gender"],
          ["contactNumber", "Contact Number"],
          ["age", "Age"],
          ["address", "Address"],
          ["experience", "Experience"],
        ].map(([key, label]) => (
          <div key={key}>
            <label style={{ fontWeight: "bold" }}>{label}</label>
            <input
              type="text"
              placeholder={`Enter ${label}`}
              value={form[key]}
              onChange={(e) => updateField(key, e.target.value)}
              style={{
                padding: 8,
                border: "1px solid #ccc",
                borderRadius: 4,
                width: "100%",
              }}
            />
          </div>
        ))}
      </div>

      {/* BUTTONS */}
      <div
        style={{
          gridColumn: "1 / 3",
          display: "flex",
          justifyContent: "flex-end",
          gap: 10,
          marginTop: 20,
        }}
      >
        <button
          type="button"
          onClick={resetForm}
          style={{
            background: "none",
            border: "none",
            color: "#000",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          CANCEL
        </button>

        <button
          type="submit"
          style={{
            backgroundColor: "#ccc",
            border: "none",
            padding: "8px 15px",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          SAVE
        </button>
      </div>
    </form>
  );
}
