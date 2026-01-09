import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:3000";

export default function EditMechanicPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    contactNumber: "",
    experience: "",
    about: "",
  });

  // ⭐ NEW: account state
  const [account, setAccount] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    axios.get(`${API_URL}/mechanics/${id}`).then((res) => {
      const m = res.data;

      setFormData({
        firstName: m.firstName,
        middleName: m.middleName || "",
        lastName: m.lastName,
        contactNumber: m.contactNumber?.replace("+63", "") || "",
        experience: m.experience || "",
        about: m.about || "",
      });

      // ⭐ NEW
      setAccount((prev) => ({
        ...prev,
        email: m.email || "",
      }));

      setPreview(
        m.image ? `${API_URL}/uploads/${m.image}` : "/no-image.png"
      );
    });
  }, [id]);

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!/^9\d{9}$/.test(formData.contactNumber)) {
    Swal.fire("Error", "Invalid Philippine contact number", "error");
    return;
  }

  if (account.password) {
    if (account.password.length < 6) {
      Swal.fire("Error", "Password must be at least 6 characters", "error");
      return;
    }

    if (account.password !== account.confirmPassword) {
      Swal.fire("Error", "Passwords do not match", "error");
      return;
    }
  }

  try {
    // ✅ MAIN UPDATE (THIS IS WHERE IT GOES)
    await axios.put(`${API_URL}/mechanics/${id}`, {
      ...formData,
      email: account.email,
      ...(account.password && { password: account.password }),
      contactNumber: `+63${formData.contactNumber}`,
    });

    if (imageFile) {
      const img = new FormData();
      img.append("image", imageFile);
      await axios.post(`${API_URL}/mechanics/${id}/image`, img);
    }

    Swal.fire("Success", "Mechanic updated successfully", "success");
    navigate(`/mechanics/${id}/view`);
  } catch (err) {
    Swal.fire(
      "Error",
      err.response?.data?.message || "Update failed",
      "error"
    );
  }
};


  return (
    <div style={page}>
      {/* Breadcrumb */}
      <div style={breadcrumb}>
        <span style={link} onClick={() => navigate("/mechanics")}>
          Mechanics
        </span>
        <span> / Edit Mechanic</span>
      </div>

      <div style={card}>
        {/* HEADER */}
        <div style={header}>
          <img src={preview} alt="Preview" style={avatar} />
          <div>
            <h2 style={name}>
              {formData.firstName} {formData.lastName}
            </h2>
            <p style={subtitle}>Edit mechanic information</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={grid}>
            {/* PERSONAL */}
            <InfoCard title="Personal Information">
              <Input
                placeholder="First Name"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
              />
              <Input
                placeholder="Middle Name"
                value={formData.middleName}
                onChange={(e) =>
                  setFormData({ ...formData, middleName: e.target.value })
                }
              />
              <Input
                placeholder="Last Name"
                value={formData.lastName}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
              />
              <PhoneInput
                value={formData.contactNumber}
                onChange={(v) =>
                  setFormData({ ...formData, contactNumber: v })
                }
              />
            </InfoCard>

            {/* WORK */}
            <InfoCard title="Work Information">
              <Input
                placeholder="Experience (years)"
                value={formData.experience}
                onChange={(e) =>
                  setFormData({ ...formData, experience: e.target.value })
                }
              />

              <textarea
                style={textarea}
                placeholder="About mechanic"
                value={formData.about}
                onChange={(e) =>
                  setFormData({ ...formData, about: e.target.value })
                }
              />

              <input
                type="file"
                style={input}
                onChange={(e) => {
                  setImageFile(e.target.files[0]);
                  setPreview(URL.createObjectURL(e.target.files[0]));
                }}
              />
            </InfoCard>

            {/* ⭐ NEW: ACCOUNT */}
            <InfoCard title="Account Settings">
              <Input
                type="email"
                placeholder="Email"
                value={account.email}
                onChange={(e) =>
                  setAccount({ ...account, email: e.target.value })
                }
              />
              <Input
                type="password"
                placeholder="New Password (optional)"
                value={account.password}
                onChange={(e) =>
                  setAccount({ ...account, password: e.target.value })
                }
              />
              <Input
                type="password"
                placeholder="Confirm Password"
                value={account.confirmPassword}
                onChange={(e) =>
                  setAccount({
                    ...account,
                    confirmPassword: e.target.value,
                  })
                }
              />
            </InfoCard>
          </div>

          {/* ACTIONS */}
          <div style={actions}>
            <button
              type="button"
              style={btnSecondary}
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button type="submit" style={btnPrimary}>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- COMPONENTS ---------- */

const InfoCard = ({ title, children }) => (
  <div style={infoCard}>
    <h3 style={cardTitle}>{title}</h3>
    <div style={cardContent}>{children}</div>
  </div>
);

const Input = (props) => <input {...props} style={input} />;

const PhoneInput = ({ value, onChange }) => (
  <div style={phoneRow}>
    <div style={countryBox}>🇵🇭 +63</div>
    <input
      style={phoneInput}
      maxLength={10}
      placeholder="9XXXXXXXXX"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
    />
  </div>
);



const page = {

  margin: "0 auto",
  fontFamily: "Inter, system-ui, sans-serif",
};

const breadcrumb = {
  marginBottom: 16,
  display: "flex",
  justifyContent: "flex-end",
  gap: 6,
};

const link = {
  color: "#2563eb",
  cursor: "pointer",
};

const card = {
  background: "#fff",
  borderRadius: 20,
  padding: 28,
  boxShadow: "0 14px 34px rgba(0,0,0,0.08)",
};

const header = {
  display: "flex",
  gap: 20,
  alignItems: "center",
  marginBottom: 28,
};

const avatar = {
  width: 100,
  height: 100,
  borderRadius: "50%",
  objectFit: "cover",
  border: "3px solid #e5e7eb",
};

const name = {
  margin: 0,
  fontSize: 22,
  fontWeight: 700,
};

const subtitle = {
  fontSize: 14,
  color: "#6b7280",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 20,
};

const infoCard = {
  background: "#f9fafb",
  borderRadius: 14,
  padding: 18,
};

const cardTitle = {
  marginBottom: 12,
  fontSize: 16,
  fontWeight: 600,
};

const cardContent = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const input = {
  padding: 12,
  borderRadius: 10,
  border: "1px solid #e5e7eb",
};

const textarea = {
  ...input,
  minHeight: 100,
};

const phoneRow = {
  display: "flex",
  alignItems: "center",
  gap: 8,
};

const countryBox = {
  padding: "12px 10px",
  borderRadius: 10,
  background: "#e0e7ff",
  color: "#3730a3",
  fontWeight: 600,
};

const phoneInput = {
  flex: 1,
  padding: 12,
  borderRadius: 10,
  border: "1px solid #e5e7eb",
};

const actions = {
  marginTop: 28,
  display: "flex",
  justifyContent: "flex-end",
  gap: 12,
};

const btnPrimary = {
  padding: "12px 26px",
  background: "linear-gradient(135deg, #2563eb, #1e40af)",
  color: "#fff",
  borderRadius: 12,
  border: "none",
  fontWeight: 600,
  cursor: "pointer",
};

const btnSecondary = {
  padding: "12px 26px",
  background: "#e5e7eb",
  borderRadius: 12,
  border: "none",
  cursor: "pointer",
};
