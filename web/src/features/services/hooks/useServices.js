import { useState, useEffect } from "react";
import Swal from "sweetalert2";

// Accept optional initial data
export const useServices = (initialData = []) => {
  const [services, setServices] = useState([]);

  // Load existing services when hook is first used
  useEffect(() => {
    if (initialData.length > 0) {
      setServices(initialData);
    }
  }, [initialData]);

  const addService = async () => {
    const { value: serviceName } = await Swal.fire({
      title: "Enter new Service",
      input: "text",
      inputPlaceholder: "Enter service...",
      showCancelButton: true,
      inputValidator: (value) => {
        if (!value) return "You need to enter a service name!";
      },
    });

    if (serviceName) {
      // Check if service already exists (by name)
      const exists = services.some(
        (s) => s.name.toLowerCase() === serviceName.toLowerCase()
      );

      if (exists) {
        return Swal.fire({
          icon: "error",
          title: "Service Exists",
          text: `${serviceName} already exists!`,
        });
      }

      const newService = {
        id: Date.now(),
        name: serviceName,
        createdAt: new Date().toLocaleString(),
      };
      setServices([...services, newService]);

      Swal.fire({
        icon: "success",
        title: "Service Added",
        text: `${serviceName} added successfully.`,
      });
    }
  };

  const deleteService = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This service will be deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        setServices(services.filter((item) => item.id !== id));
        Swal.fire("Deleted!", "Service has been deleted.", "success");
      }
    });
  };

  const updateService = async (service) => {
    const { value: newName } = await Swal.fire({
      title: "Update Service Name",
      input: "text",
      inputValue: service.name,
      showCancelButton: true,
      inputValidator: (value) => {
        if (!value) return "Service name cannot be empty!";
      },
    });

    if (newName) {
      // Check if another service already has this name
      const exists = services.some(
        (s) => s.name.toLowerCase() === newName.toLowerCase() && s.id !== service.id
      );

      if (exists) {
        return Swal.fire({
          icon: "error",
          title: "Service Exists",
          text: `${newName} already exists!`,
        });
      }

      setServices(
        services.map((s) => (s.id === service.id ? { ...s, name: newName } : s))
      );
      Swal.fire("Updated!", "Service name has been updated.", "success");
    }
  };

  return {
    services,
    addService,
    deleteService,
    updateService,
    setServices,
  };
};
