import { createContext } from "react";
import type { Spot } from "../api/spots";

export interface SpotsContextType {
  spots: Spot[];
  spotSeleccionado: Spot | null;
  spotEditar: Spot | null;
  loading: boolean;
  cargarSpots: () => Promise<void>;
  seleccionarSpot: (spot: Spot | null) => void;
  setSpotEditar: (spot: Spot | null) => void;
  guardarSpot: (spot: Spot) => Promise<void>;
  eliminarSpot: (id: number) => Promise<void>;
}

export const SpotsContext = createContext<SpotsContextType | undefined>(
  undefined,
);
