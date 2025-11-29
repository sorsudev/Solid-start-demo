import { useNavigate } from "@solidjs/router";
import { graphQLClient } from "~/lib/api";

export function useAuthGuard() {
  const navigate = useNavigate();

  const originalRequest = graphQLClient.request.bind(graphQLClient);

  graphQLClient.request = async (...args) => {
    try {
      return await originalRequest(...args);
    } catch (err) {
      const status = err?.response?.errors?.[0]?.extensions?.http?.status;
      
      if (status === 401) {
        localStorage.removeItem("token");
        navigate("/session_expired");
        return;
      }
      
      throw err;
    }
  };
}