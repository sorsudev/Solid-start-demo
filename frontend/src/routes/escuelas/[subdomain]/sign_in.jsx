import { createSignal, onMount } from "solid-js";
import { useParams, useNavigate } from "@solidjs/router";
import { graphQLClient } from "~/lib/api";

export default function SignInPage() {
  const { subdomain } = useParams();
  const navigate = useNavigate();

  const [username, setUsername] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [error, setError] = createSignal("");

  onMount(() => {
    const token = localStorage.getItem("token");

    if (token) {
      navigate(`/escuelas/${subdomain}/dashboard`, { replace: true });
    }
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const mutation = `
        mutation Login($username: String!, $password: String!, $subdomain: String!) {
          login(username: $username, password: $password, subdomain: $subdomain) {
            token
            user { username role schoolId }
          }
        }
      `;

      const data = await graphQLClient.request(mutation, {
        username: username(),
        password: password(),
        subdomain,
      });

      const token = data?.login?.token;

      if (!token) throw new Error();

      localStorage.setItem("token", token);
      localStorage.setItem("school_subdomain", subdomain);

      navigate(`/escuelas/${subdomain}/dashboard`);
    } catch (err) {
      setError("❌ Credenciales incorrectas o servidor con problemas");
    }
  };

  return (
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-4">
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-sm">
        <h1 class="text-2xl font-bold text-center text-gray-800 mb-2">
          Bienvenido
        </h1>
        <p class="text-center text-gray-500 mb-6 text-sm">
          Inicia sesión en {subdomain}
        </p>

        {error() && (
          <p class="mb-3 text-center text-sm bg-red-100 text-red-600 py-2 rounded">
            {error()}
          </p>
        )}

        <form class="space-y-4" onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Usuario"
            class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring focus:ring-blue-300 outline-none"
            onInput={(e) => setUsername(e.currentTarget.value)}
          />

          <input
            type="password"
            placeholder="Contraseña"
            class="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring focus:ring-blue-300 outline-none"
            onInput={(e) => setPassword(e.currentTarget.value)}
          />

          <button
            type="submit"
            class="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Ingresar
          </button>
        </form>

        <p class="text-center text-xs text-gray-400 mt-6">
          © 2025 School Admin System
        </p>
      </div>
    </div>
  );
}