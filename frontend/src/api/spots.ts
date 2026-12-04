import { request } from "./client";

export type Spot = {
  id?: number;
  nombre: string;
  categoria_id: number;
  categoria_nombre?: string;
  descripcion: string;
  direccion: string;
  referencia: string;
  wifi: boolean;
  enchufes: boolean;
  latitud: number;
  longitud: number;
  calificacion: number;
};

export const getSpots = () => request<Spot[]>("/api/spots");

export const createSpot = (spot: Spot) =>
  request<Spot>("/api/spots", {
    method: "POST",
    body: JSON.stringify(spot),
  });

export const updateSpot = (id: number, spot: Spot) =>
  request<Spot>(`/api/spots/${id}`, {
    method: "PUT",
    body: JSON.stringify(spot),
  });

export const deleteSpot = (id: number) =>
  request<{ message: string }>(`/api/spots/${id}`, {
    method: "DELETE",
  });