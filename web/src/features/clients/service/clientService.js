
export const fetchClients = async () => {
  return [
    { 
      id: 1, lastName: "Snow", firstName: "Jon", age: 35, 
      address: "P4, Poblacion Valencia City Bukidnon", gender: "Male",
      contactNumber: "+639150159221" 
    }, 
    { id: 2, lastName: "Lannister", firstName: "Cersei", age: 42, address: "King's Landing", gender: "Female", contactNumber: "+639123456789" },
    { id: 3, lastName: "Stark", firstName: "Arya", age: 16, address: "Winterfell", gender: "Female", contactNumber: "+639987654321" },
  ];
};
