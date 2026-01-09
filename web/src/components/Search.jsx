import React from "react";

export default function Search({ value, onChange, placeholder = "Search..." }) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      style={{
        width: 375,
        boxShadow: "0 6px 18px rgba(0,0,0,0.1)",
        height: 44,
        paddingLeft: 18,
        fontSize: 16,
        border: "none",
        borderRadius: 10,
        display: "block",
        outline: "none",
        color: "#222",
      }}
    />
  );
}
