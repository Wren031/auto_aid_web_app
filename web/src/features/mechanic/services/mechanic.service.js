import axios from "axios";

const API_BASE = "http://localhost:3000";

export const createMechanicApi = async (formData, imageFile) => {
  const res = await axios.post(`${API_BASE}/mechanics`, formData);
  const mechanicId = res.data.id;
  if (imageFile) {
    const imgForm = new FormData();
    imgForm.append("image", imageFile);

    await axios.post(
      `${API_BASE}/mechanics/${mechanicId}/image`,
      imgForm,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  }

  return res.data;
};
