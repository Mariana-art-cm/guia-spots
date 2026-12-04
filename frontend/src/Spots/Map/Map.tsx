import { useEffect, useRef, useState } from "react";
import { useSpots } from "../../Hooks/useSpots";
import { loadGoogleMaps } from "../../utils/loadGoogleMaps";

const CHETUMAL_DEFAULT = { lat: 18.5042, lng: -88.3055 };

export function Map() {
  const { spotSeleccionado } = useSpots();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const originMarkerRef = useRef<google.maps.Marker | null>(null);
  const destMarkerRef = useRef<google.maps.Marker | null>(null);
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  const [origenCoords, setOrigenCoords] = useState<{
    lat: number;
    lng: number;
  }>(CHETUMAL_DEFAULT);
  const [nombreOrigen, setNombreOrigen] = useState<string>(
    "Obteniendo ubicación...",
  );
  const [nombreDestino, setNombreDestino] = useState<string>(
    "Selecciona un spot de la lista",
  );
  const [distancia, setDistancia] = useState<string>("");
  const [duracion, setDuracion] = useState<string>("");
  const [usandoFallback, setUsandoFallback] = useState<boolean>(false);

  // Geolocalización: ubicación real o fallback a Chetumal
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setOrigenCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setUsandoFallback(false);
        },
        () => {
          setOrigenCoords(CHETUMAL_DEFAULT);
          setUsandoFallback(true);
        },
        { timeout: 6000 },
      );
    } else {
      setOrigenCoords(CHETUMAL_DEFAULT);
      setUsandoFallback(true);
    }
  }, []);

  // Inicializar Mapa y Geocodificación del Origen
  useEffect(() => {
    loadGoogleMaps()
      .then(() => {
        if (!mapContainerRef.current) return;

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new google.maps.Map(
            mapContainerRef.current,
            {
              center: origenCoords,
              zoom: 14,
              mapTypeControl: false,
              streetViewControl: false,
            },
          );
        }

        // Marcador de Origen (A)
        if (originMarkerRef.current) originMarkerRef.current.setMap(null);
        originMarkerRef.current = new google.maps.Marker({
          position: origenCoords,
          map: mapInstanceRef.current,
          title: "Origen",
          label: { text: "A", color: "white", fontWeight: "bold" },
        });

        // Geocodificación inversa del Origen
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: origenCoords }, (results, status) => {
          if (status === "OK" && results && results[0]) {
            setNombreOrigen(results[0].formatted_address);
          } else {
            setNombreOrigen(
              usandoFallback
                ? "Chetumal, Quintana Roo (Ubicación por defecto)"
                : `${origenCoords.lat.toFixed(4)}, ${origenCoords.lng.toFixed(4)}`,
            );
          }
        });
      })
      .catch(console.error);
  }, [origenCoords, usandoFallback]);

  // Marcador Destino, ajuste de vista (fitBounds), Geocodificación Destino y Routes API en naranja
  useEffect(() => {
    if (!spotSeleccionado) return;

    loadGoogleMaps()
      .then(async () => {
        const map = mapInstanceRef.current;
        if (!map) return;

        const destinoCoords = {
          lat: Number(spotSeleccionado.latitud),
          lng: Number(spotSeleccionado.longitud),
        };

        // Marcador de Destino (B)
        if (destMarkerRef.current) destMarkerRef.current.setMap(null);
        destMarkerRef.current = new google.maps.Marker({
          position: destinoCoords,
          map,
          title: spotSeleccionado.nombre,
          label: { text: "B", color: "white", fontWeight: "bold" },
        });

        // Ajustar el mapa para ver ambos marcadores
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(origenCoords);
        bounds.extend(destinoCoords);
        map.fitBounds(bounds);

        // Geocodificación inversa del Destino
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: destinoCoords }, (results, status) => {
          if (status === "OK" && results && results[0]) {
            setNombreDestino(results[0].formatted_address);
          } else {
            setNombreDestino(
              `${spotSeleccionado.nombre} - ${spotSeleccionado.direccion}`,
            );
          }
        });

        // Routes API (Nueva) para trazar ruta naranja y obtener distancia/tiempo reales
        try {
          const scriptTag = document.querySelector<HTMLScriptElement>(
            'script[src*="maps.googleapis.com/maps/api/js"]',
          );
          const apiKey = scriptTag
            ? new URL(scriptTag.src).searchParams.get("key") || ""
            : import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

          const response = await fetch(
            "https://routes.googleapis.com/directions/v2:computeRoutes",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": apiKey,
                "X-Goog-FieldMask":
                  "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline",
              },
              body: JSON.stringify({
                origin: {
                  location: {
                    latLng: {
                      latitude: origenCoords.lat,
                      longitude: origenCoords.lng,
                    },
                  },
                },
                destination: {
                  location: {
                    latLng: {
                      latitude: destinoCoords.lat,
                      longitude: destinoCoords.lng,
                    },
                  },
                },
                travelMode: "DRIVE",
                routingPreference: "TRAFFIC_AWARE",
                languageCode: "es-MX",
                units: "METRIC",
              }),
            },
          );

          const data = await response.json();
          const ruta = data.routes?.[0];

          if (ruta) {
            // Formatear distancia y tiempo reales
            const km = (ruta.distanceMeters / 1000).toFixed(1);
            const segundos = parseInt(ruta.duration.replace("s", ""), 10);
            const minutos = Math.max(1, Math.round(segundos / 60));

            setDistancia(`${km} km`);
            setDuracion(`${minutos} min`);

            // Decodificar polilínea y dibujar ruta en naranja
            if (
              ruta.polyline?.encodedPolyline &&
              google.maps.geometry?.encoding
            ) {
              const path = google.maps.geometry.encoding.decodePath(
                ruta.polyline.encodedPolyline,
              );

              if (polylineRef.current) polylineRef.current.setMap(null);
              polylineRef.current = new google.maps.Polyline({
                path,
                geodesic: true,
                strokeColor: "#f97316",
                strokeOpacity: 0.95,
                strokeWeight: 5,
                map,
              });
            }
          } else {
            setDistancia("N/D");
            setDuracion("N/D");
          }
        } catch (err) {
          console.error("Error en Routes API:", err);
          setDistancia("N/D");
          setDuracion("N/D");
        }
      })
      .catch(console.error);
  }, [spotSeleccionado, origenCoords]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">
          Mapa y Ruta en Tiempo Real
        </span>

        {distancia && duracion && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-0.5 rounded-full">
              Distancia: {distancia}
            </span>
            <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
              Tiempo: {duracion}
            </span>
          </div>
        )}
      </div>

      <div
        ref={mapContainerRef}
        className="w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-gray-200 bg-gray-100"
      />

      <div className="text-xs text-gray-700 bg-gray-50 border border-gray-200/80 p-3 rounded-xl flex flex-col gap-1.5">
        <div className="flex items-start gap-2">
          <span className="font-bold text-red-600 shrink-0">Origen (A):</span>
          <span className="line-clamp-2">{nombreOrigen}</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="font-bold text-orange-600 shrink-0">
            Destino (B):
          </span>
          <span className="line-clamp-2">{nombreDestino}</span>
        </div>
      </div>
    </div>
  );
}
