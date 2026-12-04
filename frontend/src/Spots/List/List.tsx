import { useState } from "react";
import { useSpots } from "../../Hooks/useSpots";
import { Loading } from "../../Components/Loading";

export function List() {
  const {
    spots,
    loading,
    seleccionarSpot,
    spotSeleccionado,
    setSpotEditar,
    eliminarSpot,
  } = useSpots();
  const [filtroCategoria, setFiltroCategoria] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");

  if (loading) return <Loading />;

  const spotsFiltrados = spots.filter((s) => {
    const coincideCat =
      filtroCategoria === "Todos" || s.categoria_nombre === filtroCategoria;
    const coincideTexto =
      s.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      s.descripcion.toLowerCase().includes(busqueda.toLowerCase());
    return coincideCat && coincideTexto;
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="font-bold text-gray-800 text-base">
          Spots Recomendados ({spotsFiltrados.length})
        </h2>

        <input
          type="text"
          placeholder="Buscar lugar..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="h-9 px-3 rounded-xl border border-gray-300 text-xs focus:outline-none focus:border-orange-500"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {["Todos", "Estudio", "Cafetería", "Espacio Cultural"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFiltroCategoria(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition ${
              filtroCategoria === cat
                ? "bg-orange-500 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-1">
        {spotsFiltrados.map((spot) => (
          <div
            key={spot.id}
            onClick={() => seleccionarSpot(spot)}
            className={`p-3.5 rounded-xl border transition cursor-pointer ${
              spotSeleccionado?.id === spot.id
                ? "border-orange-500 bg-orange-50/30"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-[11px] font-semibold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-md">
                  {spot.categoria_nombre}
                </span>
                <h3 className="font-bold text-gray-800 text-sm mt-1">
                  {spot.nombre}
                </h3>
              </div>
              <span className="text-xs font-bold text-amber-500">
                Calif: {spot.calificacion}/5
              </span>
            </div>

            <p className="text-xs text-gray-600 mt-1">{spot.descripcion}</p>
            <p className="text-[11px] text-gray-400 mt-1">
              Dirección: {spot.direccion}
            </p>

            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
              <div className="flex gap-2 text-[11px]">
                {spot.wifi && (
                  <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                    Wi-Fi
                  </span>
                )}
                {spot.enchufes && (
                  <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Enchufes
                  </span>
                )}
              </div>

              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setSpotEditar(spot)}
                  className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                >
                  Editar
                </button>
                <button
                  onClick={() => spot.id && eliminarSpot(spot.id)}
                  className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
