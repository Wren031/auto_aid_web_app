import { useState } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

export const useMechanic = (initialData = []) => {
  const [mechanics, setMechanics] = useState(initialData);

  const addMechanic = (mechanic) => {
    setMechanics((prev) => [...prev, mechanic]);
  };

  const searchMechanics = (text) => {
    return mechanics.filter(
      (item) =>
        item.name.toLowerCase().includes(text.toLowerCase()) ||
        item.address.toLowerCase().includes(text.toLowerCase())
    );
  };

  const showMechanicDetails = (mechanic) => {
    MySwal.fire({
      title: `<strong>${mechanic.name}</strong>`,
      html: `
        <img src="${mechanic.image}" alt="${mechanic.name}" style="width:200px;height:180px;border-radius:12px;margin-bottom:15px;" />
        <div style="text-align:left;">
          <p><strong>ID:</strong> ${mechanic.id}</p>
          <p><strong>Address:</strong> ${mechanic.address}</p>
          <p><strong>Specialization:</strong> ${mechanic.specialization}</p>
          <p><strong>Status:</strong> ${mechanic.status}</p>
        </div>
      `,
      showCloseButton: true,
      showConfirmButton: false,
      width: 400,
    });
  };

  return { mechanics, addMechanic, searchMechanics, showMechanicDetails };
};
