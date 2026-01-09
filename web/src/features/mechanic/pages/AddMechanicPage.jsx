import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:3000";
const BUKIDNON_CODE = "101300000";

export default function AddMechanicPage() {
  const navigate = useNavigate();

  const [specializations, setSpecializations] = useState([]);
  const [cities, setCities] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [imageFile, setImageFile] = useState(null);

  const [addressData, setAddressData] = useState({
    province: "Bukidnon",
    city: "",
    barangay: "",
    purok: "",
  });

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    firstName: "",
    middleName: "",
    lastName: "",
    contactNumber: "",
    specialization: "",
    experience: "",
    about: "",
    address: "",
  });

  useEffect(() => {
    fetchSpecializations();
    fetchCities();
  }, []);

  useEffect(() => {
    const address = `${addressData.purok}, ${addressData.barangay}, ${addressData.city}, ${addressData.province}`;
    setFormData((p) => ({ ...p, address }));
  }, [addressData]);

  const fetchSpecializations = async () => {
    const res = await axios.get(`${API_URL}/specializations`);
    setSpecializations(res.data);
  };

  const fetchCities = async () => {
    const res = await axios.get(
      `https://psgc.gitlab.io/api/provinces/${BUKIDNON_CODE}/cities-municipalities/`
    );
    setCities(res.data);
  };

  const fetchBarangays = async (cityCode) => {
    const res = await axios.get(
      `https://psgc.gitlab.io/api/cities-municipalities/${cityCode}/barangays/`
    );
    setBarangays(res.data);
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.username ||
      !formData.password ||
      !formData.firstName ||
      !formData.lastName ||
      !formData.contactNumber ||
      !formData.address ||
      !formData.specialization
    ) {
      Swal.fire("Error", "Please fill all required fields", "error");
      return;
    }

    if (!/^9\d{9}$/.test(formData.contactNumber)) {
      Swal.fire("Error", "Invalid Philippine contact number", "error");
      return;
    }

    const payload = {
      firstName: formData.firstName,
      middleName: formData.middleName || null,
      lastName: formData.lastName,
      address: formData.address,
      specializationId: formData.specialization,
      experience: formData.experience ? Number(formData.experience) : null,
      about: formData.about || null,
      contactNumber: `+63${formData.contactNumber}`,
      email: formData.username,
      password: formData.password,
      status: "AVAILABLE",
    };

    try {
      const res = await axios.post(`${API_URL}/mechanics`, payload);

      if (imageFile) {
        const img = new FormData();
        img.append("image", imageFile);
        await axios.post(`${API_URL}/mechanics/${res.data.id}/image`, img);
      }

      Swal.fire("Success", "Mechanic added successfully", "success");
      navigate("/mechanics");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to add mechanic", "error");
    }
  };

  return (
    <div style={page}>
      {/* Breadcrumb */}
      <div style={breadcrumb}>
        <span style={link} onClick={() => navigate("/mechanics")}>
          Mechanics
        </span>
        <span> / Add Mechanic</span>
      </div>

      <h1 style={title}>Add Mechanic</h1>

      <form onSubmit={handleSubmit} style={formGrid}>
        {/* LEFT */}
        <div style={column}>
          <Section title="Account" />
          <Input name="username" placeholder="Email" onChange={handleChange} />
          <Input type="password" name="password" placeholder="Password" onChange={handleChange} />

          <Section title="Name" />
          <Input name="firstName" placeholder="First Name" onChange={handleChange} />
          <Input name="middleName" placeholder="Middle Name" onChange={handleChange} />
          <Input name="lastName" placeholder="Last Name" onChange={handleChange} />

          <div style={phoneRow}>
            <div style={countryBox}>🇵🇭 +63</div>
            <input
              style={phoneInput}
              placeholder="9XXXXXXXXX"
              maxLength={10}
              value={formData.contactNumber}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  contactNumber: e.target.value.replace(/\D/g, ""),
                })
              }
            />
          </div>

          <Section title="Address" />
          <Input value="Bukidnon" disabled />

          <Select
            onChange={(e) => {
              const code = e.target.value;
              const city = cities.find((c) => c.code === code)?.name || "";
              setAddressData({ ...addressData, city, barangay: "" });
              fetchBarangays(code);
            }}
          >
            <option value="">Select City / Municipality</option>
            {cities.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </Select>

          <Select onChange={(e) => setAddressData({ ...addressData, barangay: e.target.value })}>
            <option value="">Select Barangay</option>
            {barangays.map((b) => (
              <option key={b.code} value={b.name}>{b.name}</option>
            ))}
          </Select>

          <Input
            placeholder="Purok / Street"
            onChange={(e) => setAddressData({ ...addressData, purok: e.target.value })}
          />
        </div>

        {/* RIGHT */}
        <div style={column}>
          <Section title="Work Info" />
          <Select name="specialization" onChange={handleChange}>
            <option value="">Select Specialization</option>
            {specializations.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>

          <Input name="experience" placeholder="Experience (years)" onChange={handleChange} />

          <textarea
            style={{ ...input, minHeight: 90 }}
            name="about"
            placeholder="About mechanic"
            onChange={handleChange}
          />

          <input type="file" style={input} onChange={(e) => setImageFile(e.target.files[0])} />
        </div>

        {/* ACTIONS */}
        <div style={actions}>
          <button
            type="button"
            style={cancelButton}
            onClick={() => navigate("/mechanics")}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#d1d5db")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#e5e7eb")}
          >
            Cancel
          </button>

          <button
            type="submit"
            style={primaryButton}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 8px 18px rgba(37,99,235,0.45)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 6px 14px rgba(37,99,235,0.35)";
            }}
          >
            Save Mechanic
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- COMPONENTS ---------- */
const Section = ({ title }) => <div style={sectionTitle}>{title}</div>;
const Input = (props) => <input {...props} style={input} />;
const Select = (props) => <select {...props} style={input} />;

/* ---------- STYLES ---------- */
const page = { maxWidth: "100%" };
const breadcrumb = { marginBottom: 10, display: "flex", justifyContent: "flex-end", gap: 5 };
const link = { color: "#2563eb", cursor: "pointer" };
const title = { fontSize: 26, fontWeight: "bold", marginBottom: 20 };
const formGrid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 };
const column = { display: "flex", flexDirection: "column", gap: 10 };
const input = { padding: 12, borderRadius: 6, border: "1px solid #ccc" };
const sectionTitle = { marginTop: 10, fontWeight: "bold", borderBottom: "1px solid #eee" };
const actions = { gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 12 };

const primaryButton = {
  background: "linear-gradient(135deg, #2563eb, #1e40af)",
  color: "#fff",
  padding: "10px 22px",
  borderRadius: 8,
  fontWeight: 600,
  fontSize: 14,
  border: "none",
  cursor: "pointer",
  boxShadow: "0 6px 14px rgba(37,99,235,0.35)",
  transition: "all 0.2s ease",
};

const cancelButton = {
  background: "#e5e7eb",
  color: "#374151",
  padding: "10px 18px",
  borderRadius: 8,
  fontWeight: 500,
  fontSize: 14,
  border: "none",
  cursor: "pointer",
};

const phoneRow = { display: "flex", alignItems: "center", gap: 8 };
const countryBox = { padding: "12px 10px", border: "1px solid #ccc", borderRadius: 6 };
const phoneInput = { flex: 1, padding: 12, borderRadius: 6, border: "1px solid #ccc" };
