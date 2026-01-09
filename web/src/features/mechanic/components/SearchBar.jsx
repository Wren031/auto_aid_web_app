import { useState } from "react";

export default function SearchBar({ onSearch }) {
  const [text, setText] = useState("");

  return (
    <input
      type="text"
      placeholder="Search mechanic..."
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onSearch(e.target.value);
      }}
      style={{ padding: 10, width: 300, marginBottom: 20 }}
    />
  );
}
