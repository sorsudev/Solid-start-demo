import { GraphQLClient } from "graphql-request";
import { logout } from "./auth";

export const API_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

async function authFetch(url, options = {}) {
  const token = localStorage.getItem("token");
  const subdomain = localStorage.getItem("school_subdomain");

  options.headers = {
    "Content-Type": "application/json",
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(subdomain ? { "x-school-subdomain": subdomain } : {})
  };

  const response = await fetch(url, options);

  if (response.status === 401) {
    console.warn("Token inválido o expirado ➜ Logout forzado");
    logout();
    throw new Error("Sesión expirada");
  }

  return response;
}

export const graphQLClient = new GraphQLClient(`${API_URL}/apiquery`, {
  credentials: "include",
  mode: "cors",
  fetch: authFetch
});

export async function getAllSchools() {
  const q = `
    query {
        schools {
          id
          name
          adminUsername
          subdomain
        }
      }
  `;
  return (await graphQLClient.request(q));
}

export async function getUsersBySchool() {
  const q = `
    query {
      usersBySchool {
        id
        username
        role
        schoolId
        createdAt
      }
    }
  `;
  return (await graphQLClient.request(q)).usersBySchool;
}

export async function createUserAPI(data) {
  const m = `
    mutation CreateUser($data: CreateUserInput!) {
      createUser(data: $data) {
        id username role schoolId
      }
    }
  `;
  return graphQLClient.request(m, { data });
}

export async function updateUserAPI(id, data) {
  const m = `
    mutation UpdateUser($id: String!, $data: UpdateUserInput!) {
      updateUser(id: $id, data: $data) {
        id username role
      }
    }
  `;
  return graphQLClient.request(m, { id, data });
}

export async function deleteUserAPI(id) {
  const m = `
    mutation DeleteUser($id: ID!) {
      deleteUser(id: $id)
    }
  `;
  return graphQLClient.request(m, { id });
}

export async function changeUserPasswordAPI(id, password) {
  const m = `
    mutation ChangePwd($id: String!, $password: String!) {
      changeUserPassword(id: $id, password: $password)
    }
  `;
  return graphQLClient.request(m, { id, password });
}