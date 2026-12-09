import { useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { categories, categoryById } from "../data/categories";
import { settlementById } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { imageForCategory } from "../lib/categoryImages";
import { haversineKm, formatDistance, DEFAULT_CENTER } from "../lib/geo";
import clsx from "clsx";

function makeIcon(premium: boolean, open: boolean) {
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:38px;height:38px;">
      ${open ? `<span style="position:absolute;inset:0;border-radius:999px;background:#4F7A52;opacity:0.55;animation:map-pulse 1.8s ease-out infinite;"></span>` : ""}
      <div style="
        position:relative;width:38px;height:38px;border-radius:999px;
        background:${premium ? "#C46D51" : "#2C3E2D"};
        box-shadow:0 4px 10px rgba(0,0,0,0.35);
        border:2px solid white;
      "></div>
    </div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20],
  });
}

function makeUserIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="
      width:20px;height:20px;border-radius:999px;
      background:#2563EB;border:3px solid white;
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -14],
  });
}

function FlyToUser({ center }: { center: [number, number] | null }) {
  const map = useMap();
  if (center) map.flyTo(center, 13, { duration: 1 });
  return null;
}

export function MapPage() {
  const { businesses } = useBusinesses();
  const navigate = useNavigate();
  const [categoryId, setCategoryId] = useState("");
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);

  const list = useMemo(() => {
    let items = businesses.filter((b) => b.template !== "listing");
    if (categoryId) items = items.filter((b) => b.categoryId === categoryId);
    if (userPos) {
      items = [...items].sort(
        (a, b) =>
          haversineKm(userPos[0], userPos[1], a.lat, a.lng) -
          haversineKm(userPos[0], userPos[1], b.lat, b.lng)
      );
    }
    return items;
  }, [businesses, categoryId, userPos]);

  const locateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 }
    );
  };

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col pb-16">
      <div className="flex gap-2 overflow-x-auto border-b border-border bg-surface p-3">
        <button
          onClick={() => setCategoryId("")}
          className={clsx(
            "shrink-0 rounded-full px-3 py-1.5 text-xs font-bold",
            categoryId === "" ? "bg-ink text-white" : "bg-bg text-muted"
          )}
        >
          הכל
        </button>
        {categories
          .filter((c) => c.template !== "listing")
          .map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={clsx(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-bold",
                categoryId === c.id ? "bg-ink text-white" : "bg-bg text-muted"
              )}
            >
              {c.name}
            </button>
          ))}
      </div>

      <div className="relative flex-1">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={11}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToUser center={userPos} />
          {userPos && (
            <Marker position={userPos} icon={makeUserIcon()}>
              <Popup>המיקום שלכם</Popup>
            </Marker>
          )}
          {list.map((b) => {
            const category = categoryById(b.categoryId);
            const settlement = settlementById(b.settlementId);
            return (
              <Marker key={b.id} position={[b.lat, b.lng]} icon={makeIcon(b.isPremium, isOpenNow(b))}>
                <Popup>
                  <div style={{ width: 180 }}>
                    <img
                      src={imageForCategory(b.categoryId)}
                      alt={b.name}
                      style={{ width: "100%", height: 80, objectFit: "cover", borderRadius: 10, marginBottom: 6 }}
                    />
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{b.name}</div>
                    <div style={{ fontSize: 12, color: "#6F6A5E" }}>
                      {category?.name} · {settlement?.name}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      {isOpenNow(b) ? "🟢 פתוח עכשיו" : "⚪ סגור כעת"}
                    </div>
                    <button
                      onClick={() => navigate(`/business/${b.id}`)}
                      style={{
                        marginTop: 8,
                        width: "100%",
                        borderRadius: 999,
                        background: "#C46D51",
                        color: "white",
                        border: "none",
                        padding: "6px 0",
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      לעמוד העסק
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        <button
          onClick={locateMe}
          className="absolute bottom-4 left-4 z-[1000] flex h-12 w-12 items-center justify-center rounded-full bg-surface text-xl shadow-float"
          title="מצאו אותי"
        >
          {locating ? "⏳" : "🎯"}
        </button>
      </div>

      {userPos && (
        <div className="scroll-snap-x flex gap-2 overflow-x-auto border-t border-border bg-surface p-3">
          {list.slice(0, 10).map((b) => (
            <button
              key={b.id}
              onClick={() => navigate(`/business/${b.id}`)}
              className="snap-item shrink-0 rounded-xl bg-bg px-3 py-2 text-right text-xs"
            >
              <div className="font-bold text-ink">{b.name}</div>
              <div className="text-muted">{formatDistance(haversineKm(userPos[0], userPos[1], b.lat, b.lng))}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
