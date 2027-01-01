import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

const pinIcon = L.divIcon({
  className: "",
  html: `<div style="
    width:34px;height:34px;border-radius:999px 999px 999px 2px;
    background:var(--color-action);transform:rotate(45deg);
    border:2px solid white;box-shadow:0 4px 10px rgba(0,0,0,0.35);
  "></div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 30],
});

function ClickToMove({ onMove }: { onMove: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMove(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterOnChange({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    map.setView([lat, lng], map.getZoom());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);
  return null;
}

export function LocationPicker({
  lat,
  lng,
  onChange,
  hint = "גררו את הסיכה או הקליקו על המפה כדי לכוון את המיקום המדויק",
}: {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  hint?: string;
}) {
  return (
    <div className="isolate overflow-hidden rounded-2xl border border-border">
      <MapContainer center={[lat, lng]} zoom={14} scrollWheelZoom={false} className="h-48 w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker
          position={[lat, lng]}
          icon={pinIcon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const m = e.target as L.Marker;
              const pos = m.getLatLng();
              onChange(pos.lat, pos.lng);
            },
          }}
        />
        <ClickToMove onMove={onChange} />
        <RecenterOnChange lat={lat} lng={lng} />
      </MapContainer>
      <div className="bg-bg px-3 py-1.5 text-center text-xs text-muted">
        {hint}
      </div>
    </div>
  );
}
