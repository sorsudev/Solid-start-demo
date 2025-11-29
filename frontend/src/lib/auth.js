export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("school_subdomain");
  location.reload();
}