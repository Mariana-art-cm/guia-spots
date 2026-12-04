import { useState, useEffect, type ReactNode } from "react";
import { SpotsContext } from "./SpotsContext";
import {
  getSpots,
  createSpot,
  updateSpot,
  deleteSpot,
  type Spot,
} from "../api/spots";

export function SpotsProvider({ children }: { children: ReactNode }) {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [spotSeleccionado, setSpotSeleccionado] = useState<Spot | null>(null);
  const [spotEditar, setSpotEditar] = useState<Spot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const cargarSpots = async () => {
    setLoading(true);
    try {
      const data = await getSpots();
      setSpots(data);
      if (data.length > 0 && !spotSeleccionado) {
        setSpotSeleccionado(data[0]);
      }
    } catch (error) {
      console.error("Error cargando spots:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSpots();
  }, []);

  const guardarSpot = async (spot: Spot) => {
    if (spotEditar && spotEditar.id) {
      await updateSpot(spotEditar.id, spot);
      setSpotEditar(null);
    } else {
      await createSpot(spot);
    }
    await cargarSpots();
  };

  const eliminarSpot = async (id: number) => {
    await deleteSpot(id);
    if (spotSeleccionado?.id === id) setSpotSeleccionado(null);
    await cargarSpots();
  };

  return (
    <SpotsContext.Provider
      value={{
        spots,
        spotSeleccionado,
        spotEditar,
        loading,
        cargarSpots,
        seleccionarSpot: setSpotSeleccionado,
        setSpotEditar,
        guardarSpot,
        eliminarSpot,
      }}
    >
      {children}
    </SpotsContext.Provider>
  );
}
