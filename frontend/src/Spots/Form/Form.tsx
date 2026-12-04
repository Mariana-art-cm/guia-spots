import { useState, useEffect, type FormEvent } from "react";
import { getCategories, type Categories } from "../../api/categories";
import { useSpots } from "../../Hooks/useSpots";
import { loadGoogleMaps } from "../../utils/loadGoogleMaps";

interface SugerenciaLugar {
  texto: string;
  placePrediction: google.maps.places.PlacePrediction;
}

export function Form() {
  const { guardarSpot, spotEditar, setSpotEditar } = useSpots();
  const [categorias, setCategorias] = useState<Categories[]>([]);

  const [nombre, setNombre] = useState("");
  const [categoriaId, setCategoriaId] = useState<number>(1);
  const [direccion, setDireccion] = useState("");
  const [sugerencias, setSugerencias] = useState<SugerenciaLugar[]>([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [referencia, setReferencia] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [wifi, setWifi] = useState(true);
  const [enchufes, setEnchufes] = useState(true);
  const [latitud, setLatitud] = useState("18.504200");
  const [longitud, setLongitud] = useState("-88.305500");
  const [calificacion, setCalificacion] = useState(5);

  useEffect(() => {
    getCategories()
      .then((data) => {
        setCategorias(data);
        if (data.length > 0 && !spotEditar) {
          setCategoriaId(data[0].id);
        }
      })
      .catch(console.error);
  }, []);

  // Places API (New): Autocomplete limitado a Chetumal
  const handleDireccionChange = async (valor: string) => {
    setDireccion(valor);
    if (valor.trim().length < 3) {
      setSugerencias([]);
      setMostrarSugerencias(false);
      return;
    }

    try {
      await loadGoogleMaps();
      const { AutocompleteSuggestion } = (await google.maps.importLibrary(
        "places",
      )) as google.maps.PlacesLibrary;

      const request: google.maps.places.AutocompleteRequest = {
        input: valor,
        includedRegionCodes: ["mx"],
        locationRestriction: {
          west: -88.355,
          south: 18.475,
          east: -88.245,
          north: 18.565,
        },
      };

      const { suggestions } =
        await AutocompleteSuggestion.fetchAutocompleteSuggestions(request);
      const lista = suggestions
        .filter((s) => s.placePrediction)
        .map((s) => ({
          texto: s.placePrediction!.text.text,
          placePrediction: s.placePrediction!,
        }));

      setSugerencias(lista);
      setMostrarSugerencias(lista.length > 0);
    } catch (err) {
      console.error("Error en Places API (New):", err);
    }
  };

  // Al seleccionar una sugerencia, actualiza dirección y coordenadas automáticamente
  const seleccionarSugerencia = async (item: SugerenciaLugar) => {
    setDireccion(item.texto);
    setMostrarSugerencias(false);
    setSugerencias([]);

    try {
      const place = item.placePrediction.toPlace();
      await place.fetchFields({ fields: ["formattedAddress", "location"] });

      if (place.formattedAddress) {
        setDireccion(place.formattedAddress);
      }
      if (place.location) {
        setLatitud(place.location.lat().toFixed(6));
        setLongitud(place.location.lng().toFixed(6));
        return;
      }
    } catch (err) {
      console.warn("Intentando respaldo con Geocoder:", err);
    }

    // Respaldo con Geocoder por si Places API (New) no devuelve location
    try {
      const geocoder = new google.maps.Geocoder();
      const res = await geocoder.geocode({
        address: `${item.texto}, Chetumal, Quintana Roo`,
      });
      const loc = res.results?.[0]?.geometry?.location;
      if (loc) {
        setLatitud(loc.lat().toFixed(6));
        setLongitud(loc.lng().toFixed(6));
      }
    } catch (geoErr) {
      console.error("Error obteniendo coordenadas:", geoErr);
    }
  };

  useEffect(() => {
    if (spotEditar) {
      setNombre(spotEditar.nombre);
      setCategoriaId(spotEditar.categoria_id);
      setDireccion(spotEditar.direccion);
      setReferencia(spotEditar.referencia || "");
      setDescripcion(spotEditar.descripcion);
      setWifi(spotEditar.wifi);
      setEnchufes(spotEditar.enchufes);
      setLatitud(String(spotEditar.latitud));
      setLongitud(String(spotEditar.longitud));
      setCalificacion(spotEditar.calificacion);
    }
  }, [spotEditar]);

  const limpiarFormulario = () => {
    setNombre("");
    setCategoriaId(categorias[0]?.id || 1);
    setDireccion("");
    setSugerencias([]);
    setMostrarSugerencias(false);
    setReferencia("");
    setDescripcion("");
    setWifi(true);
    setEnchufes(true);
    setLatitud("18.504200");
    setLongitud("-88.305500");
    setCalificacion(5);
    setSpotEditar(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await guardarSpot({
      nombre,
      categoria_id: Number(categoriaId),
      descripcion,
      direccion,
      referencia,
      wifi,
      enchufes,
      latitud: parseFloat(latitud),
      longitud: parseFloat(longitud),
      calificacion: Number(calificacion),
    });
    limpiarFormulario();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
      <div className="mb-4">
        <h2 className="font-bold text-gray-800 text-base">
          {spotEditar ? "Editar Spot" : "Registrar Spot"}
        </h2>
        <p className="text-xs text-gray-500">
          Escribe la dirección en Chetumal para autocompletar coordenadas
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600">
            Nombre del Lugar
          </label>
          <input
            type="text"
            required
            placeholder="Ej. Café Literario Bahía"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600">
            Categoría
          </label>
          <select
            value={categoriaId}
            onChange={(e) => setCategoriaId(Number(e.target.value))}
            className="w-full h-10 px-3.5 rounded-xl border border-gray-300 text-sm bg-white focus:outline-none focus:border-orange-500"
          >
            {categorias.length === 0 && (
              <option value={1}>Cargando categorías...</option>
            )}
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 relative">
          <label className="text-xs font-semibold text-gray-600">
            Dirección
          </label>
          <input
            type="text"
            required
            placeholder="Escribe calle o lugar en Chetumal..."
            value={direccion}
            onChange={(e) => handleDireccionChange(e.target.value)}
            onFocus={() => {
              if (sugerencias.length > 0) setMostrarSugerencias(true);
            }}
            onBlur={() => setTimeout(() => setMostrarSugerencias(false), 300)}
            className="w-full h-10 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-orange-500"
          />

          {mostrarSugerencias && sugerencias.length > 0 && (
            <ul className="absolute top-full left-0 right-0 z-30 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
              {sugerencias.map((item, idx) => (
                <li
                  key={idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    seleccionarSugerencia(item);
                  }}
                  className="px-3.5 py-2 text-xs text-gray-700 hover:bg-orange-50 cursor-pointer border-b border-gray-100 last:border-none"
                >
                  {item.texto}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600">
            Referencia
          </label>
          <input
            type="text"
            placeholder="Ej. Frente al parque principal"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            className="w-full h-10 px-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-600">
            Descripción del Ambiente
          </label>
          <textarea
            rows={2}
            required
            placeholder="Describe el nivel de ruido, mesas, café o actividades..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600">
              Latitud
            </label>
            <input
              type="number"
              step="any"
              required
              value={latitud}
              onChange={(e) => setLatitud(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm bg-gray-50"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600">
              Longitud
            </label>
            <input
              type="number"
              step="any"
              required
              value={longitud}
              onChange={(e) => setLongitud(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-gray-300 text-sm bg-gray-50"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-700 pt-1">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={wifi}
              onChange={(e) => setWifi(e.target.checked)}
            />
            Wi-Fi Gratis
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={enchufes}
              onChange={(e) => setEnchufes(e.target.checked)}
            />
            Enchufes
          </label>
          <label className="flex items-center gap-1.5">
            Calif:
            <input
              type="number"
              min={1}
              max={5}
              value={calificacion}
              onChange={(e) => setCalificacion(Number(e.target.value))}
              className="w-12 border border-gray-300 rounded px-1.5 py-0.5 text-center"
            />
          </label>
        </div>

        <div className="flex gap-2 mt-1">
          {spotEditar && (
            <button
              type="button"
              onClick={limpiarFormulario}
              className="w-1/3 h-11 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50 cursor-pointer"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition cursor-pointer"
          >
            {spotEditar ? "Actualizar Spot" : "Guardar Spot / Ubicar"}
          </button>
        </div>
      </form>
    </div>
  );
}
