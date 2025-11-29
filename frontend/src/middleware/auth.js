import { useNavigate, useParams } from "@solidjs/router";
import { onMount } from "solid-js";

export function useProtectedRoute() {
  const navigate = useNavigate();
  const params = useParams();

  onMount(() => {
    const token = localStorage.getItem("token");
    const subdomain = localStorage.getItem("school_subdomain");

    if (!token) {
      navigate(`/escuelas/${params.subdomain}/sign_in`, { replace: true });
      return;
    }

    if (subdomain !== params.subdomain) {
      localStorage.removeItem("token");
      localStorage.removeItem("school_subdomain");
      navigate(`/escuelas/${params.subdomain}/sign_in`, { replace: true });
    }
  });
}