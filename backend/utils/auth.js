export function requireAdmin(user) {
  if (user.role !== "admin") {
    const error = Error("Acceso denegado, se requiere rol admin");
    error.extensions = { code: "FORBIDDEN", http: { status: 403 } };
    throw error;
  }
}

export function requireLogin(user) {
  if (!user) {
    const error = new Error("No autenticado");
    error.extensions = { code: "UNAUTHENTICATED", http: { status: 401 } };
    throw error;
  }
}