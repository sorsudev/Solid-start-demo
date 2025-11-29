import { useAuthGuard } from "~/hooks/useAuthGuard";
import { useProtectedRoute } from "../../../middleware/auth";

export default function Dashboard() {
  useAuthGuard();
  useProtectedRoute();

  return <h1>Panel de la Escuela ✅</h1>;
}