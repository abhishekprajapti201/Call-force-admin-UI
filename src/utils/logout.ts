
import api from "../services/api";

export async function logout() {
  try {
    await api.post("/admin/logout");
  } catch (error) {
    console.error("Logout API error:", error);
  } finally {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");

    window.location.href = "/login";
  }
}
