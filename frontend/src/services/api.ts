import axios, { AxiosError } from "axios";
import type { LoginResponse, UserDto, HouseDto, HouseStatus } from "../types";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3100";
const client = axios.create({ baseURL });

let authToken: string | null = null;

function authHeader() {
  return authToken ? { Authorization: `Bearer ${authToken}` } : {};
}

export const api = {
  setToken(token: string | null) {
    authToken = token;
  },

  async register(payload: { name: string; email: string; password: string }) {
    const res = await client.post("/auth/register", payload);
    return res.data as { id: number; name: string; email: string; isActive: boolean };
  },

  async login(payload: { email: string; password: string }) {
    const res = await client.post("/auth/login", payload);
    return res.data as LoginResponse;
  },

  async listUsers() {
    const res = await client.get("/users", { headers: authHeader() });
    return res.data as UserDto[];
  },

  async updateUser(id: number, payload: Partial<{ name: string; email: string; password: string; isActive: boolean }>) {
    const res = await client.put(`/users/${id}`, payload, { headers: authHeader() });
    return res.data as UserDto;
  },

  async deleteUser(id: number) {
    await client.delete(`/users/${id}`, { headers: authHeader() });
  },

  async listHouses(params: Partial<{ status: HouseStatus; q: string; minPrice: string; maxPrice: string }> = {}) {
    const res = await client.get("/houses", { params, headers: authHeader() });
    return res.data as HouseDto[];
  },

  async createHouse(payload: { address: string; price: string | number; status: HouseStatus; sellerId: string | number }) {
    const res = await client.post("/houses", payload, { headers: authHeader() });
    return res.data as HouseDto;
  },

  async updateHouse(id: number, payload: Partial<{ address: string; price: string | number; status: HouseStatus; sellerId: string | number }>) {
    const res = await client.put(`/houses/${id}`, payload, { headers: authHeader() });
    return res.data as HouseDto;
  },

  async deleteHouse(id: number) {
    await client.delete(`/houses/${id}`, { headers: authHeader() });
  }
};

export function humanizeError(err: unknown): string {
  if (!err) return "Error desconocido";
  const ax = err as AxiosError<any>;
  if (ax.response?.data?.message) return String(ax.response.data.message);
  if ((err as any).message) return String((err as any).message);
  return "Error desconocido";
}
