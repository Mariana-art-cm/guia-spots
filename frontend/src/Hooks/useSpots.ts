import { useContext } from "react";
import { SpotsContext } from "../Contexts/SpotsContext";

export function useSpots() {
  const context = useContext(SpotsContext);
  if (!context) {
    throw new Error("useSpots debe usarse dentro de SpotsProvider");
  }
  return context;
}
