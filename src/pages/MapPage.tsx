import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Link, useNavigate } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { categories, categoryById } from "../data/categories";
import { settlementLabel, settlements } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { coverImage } from "../lib/businessImage";
import { haversineKm, formatDistance } from "../lib/geo";
import clsx from "clsx";

// Opens on the whole area, from the south of the valley up to the Kinneret.
const REGION_BOUNDS = L.latLngBounds(settlements.map((s) => [s.lat, s.lng]));

function makeIcon(premium: boolean, open: boolean) {
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:38px;height:38px;">
      ${open ? `<span style="position:absolute;inset:0;border-radius:999px;background:var(--color-success-fill);opacity:0.55;animation:map-pulse 1.8s ease-out infinite;"></span>` : ""}
      <div style="
        position:relative;width:38px;height:38px;border-radius:999px;
        background:${premium ? "var(--color-gold)" : "var(--color-action)"};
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
  useEffect(() => {
    if (center) map.flyTo(center, 13, { duration: 1 });
  }, [map, center]);
  return null;
}

export function MapPage() {
  const { businesses, loading } = useBusinesses();
  const navigate = useNavigate();
  const [categoryId, setCategoryId] = useState("");
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState(false);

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
    setLocateError(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocateError(true);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="flex h-[calc(100dvh-67px)] flex-col pb-16">
      <div className="scroll-snap-x flex gap-2 overflow-x-auto border-b border-border bg-surface p-3">
        <button
          onClick={() => setCategoryId("")}
          className={clsx(
            "shrink-0 rounded-full px-3.5 py-2.5 text-xs font-bold",
            categoryId === "" ? "bg-palm text-white" : "bg-bg text-muted"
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
                "shrink-0 rounded-full px-3.5 py-2.5 text-xs font-bold",
                categoryId === c.id ? "bg-palm text-white" : "bg-bg text-muted"
              )}
            >
              {c.name}
            </button>
          ))}
      </div>

      {/* isolate: Leaflet uses z-indexes up to 1000, which would cover the bottom nav */}
      <div className="relative isolate flex-1">
        <MapContainer
          bounds={REGION_BOUNDS}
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
            const settlementName = settlementLabel(b);
            return (
              <Marker key={b.id} position={[b.lat, b.lng]} icon={makeIcon(b.isPremium, isOpenNow(b))}>
                <Popup>
                  <div style={{ width: 180 }}>
                    <img
                      src={coverImage(b)}
                      alt={b.name}
                      style={{ width: "100%", height: 80, objectFit: "cover", borderRadius: 10, marginBottom: 6 }}
                    />
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{b.name}</div>
                    <div style={{ fontSize: 12, color: "#566767" }}>
                      {category?.name} · {settlementName}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      {b.openingHours.length > 0 && (isOpenNow(b) ? "🟢 פתוח עכשיו" : "⚪ סגור כעת")}
                    </div>
                    <button
                      onClick={() => navigate(`/business/${b.id}`)}
                      style={{
                        marginTop: 8,
                        width: "100%",
                        borderRadius: 999,
                        background: "var(--color-action)",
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
          aria-label="מצאו אותי"
        >
          {locating ? "⏳" : "🎯"}
        </button>
        {locateError && (
          <div className="absolute bottom-20 left-4 z-[1000] max-w-60 rounded-xl bg-surface p-3 text-xs text-ink shadow-float">
            לא קיבלנו גישה למיקום. אפשר לאשר אותה בהגדרות הדפדפן ולנסות שוב.
          </div>
        )}
        {!loading && list.length === 0 && (
          <div className="absolute inset-x-4 top-4 z-[1000] mx-auto max-w-sm rounded-2xl bg-surface p-4 text-center text-sm text-ink shadow-float">
            {categoryId ? "עוד אין עסקים בקטגוריה הזו על המפה." : "עוד אין עסקים על המפה."}{" "}
            <Link to="/new-business" className="font-bold text-spring">הוסיפו את הראשון</Link>
          </div>
        )}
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
