// hooks/useClients.js
import { useEffect, useState } from "react";
import { fetchClients } from "../service/clientService";

export const useClients = () => {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      const data = await fetchClients();
      setRows(data);
    };
    load();
  }, []);

  const deleteClient = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const deleteAll = () => setRows([]);

  return {
    rows,
    setRows,
    deleteClient,
    deleteAll,
  };
};
