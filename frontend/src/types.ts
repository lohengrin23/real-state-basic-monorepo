export type AuthUser = { id: number; name: string; email: string; isActive: boolean };

export type LoginResponse = { token: string; user: AuthUser };

export type UserDto = {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type HouseStatus = "disponible" | "vendido";

export type HouseDto = {
  id: number;
  address: string;
  price: string | number;
  status: HouseStatus;
  sellerId: number;
  seller?: { id: number; name: string; email: string };
  createdAt: string;
  updatedAt: string;
};
