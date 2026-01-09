const API_URL = "http://localhost:3000/events";

export async function fetchEvents() {
  const res = await fetch(API_URL);
  return res.json();
}

export async function createEvent(data) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateEvent(id, data) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteEvent(id) {
  return fetch(`${API_URL}/${id}`, { method: "DELETE" });
}
