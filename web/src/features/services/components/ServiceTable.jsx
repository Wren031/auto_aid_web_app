import React from "react";

export default function ServiceTable({ services, deleteService, updateService, searchText }) {
  return (
    <table style={tableStyle}>
      <thead>
        <tr>
          <th style={thStyle}>ID</th>
          <th style={thStyle}>Service Name</th>
          <th style={thStyle}>Created At</th>
          <th style={thStyle}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {services.length === 0 ? (
          <tr>
            <td colSpan="4" style={emptyStyle}>
              No services found.
            </td>
          </tr>
        ) : (
          services
            .filter((s) =>
              s.name.toLowerCase().includes(searchText.toLowerCase())
            )
            .map((service) => (
              <tr key={service.id}>
                <td style={tdStyle}>{service.id}</td>
                <td style={tdStyle}>{service.name}</td>
                <td style={tdStyle}>{service.createdAt}</td>
                <td style={tdStyle}>
                  <button onClick={() => updateService(service)} style={btnEdit}>
                    Update
                  </button>
                  <button onClick={() => deleteService(service.id)} style={btnDelete}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
        )}
      </tbody>
    </table>
  );
}

// Styles
const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: 10,
};
const thStyle = {
  borderBottom: "2px solid #ddd",
  padding: 12,
  textAlign: "left",
  background: "#f5f5f5",
};
const tdStyle = {
  padding: 12,
  borderBottom: "1px solid #eee",
};
const emptyStyle = {
  textAlign: "center",
  padding: 20,
  color: "#888",
};
const btnEdit = {
  marginRight: 10,
  padding: "6px 14px",
  background: "#4caf50",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};
const btnDelete = {
  padding: "6px 14px",
  background: "#e53935",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};
