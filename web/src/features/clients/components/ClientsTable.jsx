// components/ClientsTable.jsx
import React from "react";
import { DataGrid, GridActionsCellItem } from "@mui/x-data-grid";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";

export default function ClientsTable({ rows, onView, onDelete }) {
  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "firstName", headerName: "First Name", width: 250 },
    { field: "lastName", headerName: "Last Name", width: 250 },
    { field: "age", headerName: "Age", width: 200 },
    { field: "address", headerName: "Address", width: 350 },
    { field: "contactNumber", headerName: "Contact Number", width: 250 },
    { field: "gender", headerName: "Gender", width: 200 },
    {
      field: "actions",
      type: "actions",
      headerName: "Actions",
      width: 150,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<VisibilityIcon sx={{ fontSize: 25 }} color="primary" />}
          label="View"
          onClick={() => onView(params.id)}
        />,
        <GridActionsCellItem
          icon={<DeleteIcon sx={{ fontSize: 25 }} color="error" />}
          label="Delete"
          onClick={() => onDelete(params.id)}
        />,
      ],
    },
  ];

  return (
    <DataGrid
      rows={rows}
      columns={columns}
      pageSizeOptions={[5, 10]}
      initialState={{ pagination: { paginationModel: { page: 0, pageSize: 5 } } }}
      checkboxSelection
      autoHeight
    />
  );
}
