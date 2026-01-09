import API from "./api";

export const getMechanics = async () => {
  const res = await API.get("/mechanics");
  return res.data;
};
