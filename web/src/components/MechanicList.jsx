import React from "react";
import MechanicCard from "./MechanicCard";

export default function MechanicList({ columns, showMechanicDetails }) {
  return (
    <div style={{ display: "flex", gap: 20, marginBottom: 24, width: "100%" }}>
      {columns.map((columnItems, colIndex) => (
        <div
          key={colIndex}
          style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}
        >
          {columnItems.map((item, i) => (
            <MechanicCard
              key={i}
              mechanic={item}
              onClick={() => showMechanicDetails(item)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
