"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";

import { DEPARTMENT_COORDS } from "@/lib/data/colombia-departments";
import { DEPARTMENTS_SUMMARY } from "@/lib/data/mock-data";

export function ColombiaMap({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (department: string) => void;
}) {
  return (
    <MapContainer
      center={[4.5, -74.5]}
      zoom={5.3}
      scrollWheelZoom
      className="h-full w-full rounded-xl"
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution="&copy; OpenStreetMap &copy; CARTO"
      />
      {DEPARTMENTS_SUMMARY.map((d) => {
        const coords = DEPARTMENT_COORDS[d.department];
        if (!coords) return null;
        const total = d.governorships + d.mayorships;
        const isSelected = selected === d.department;
        return (
          <CircleMarker
            key={d.department}
            center={coords}
            radius={8 + Math.min(total, 15)}
            pathOptions={{
              color: isSelected ? "#d32f2f" : "#9a2323",
              weight: isSelected ? 3 : 1.5,
              fillColor: d.governorships > 0 ? "#d32f2f" : "#ef5350",
              fillOpacity: isSelected ? 0.85 : 0.55,
            }}
            eventHandlers={{ click: () => onSelect(d.department) }}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-semibold">{d.department}</p>
                <p>Gobernaciones: {d.governorships}</p>
                <p>Alcaldías: {d.mayorships}</p>
                <p>Concejales: {d.councilors}</p>
                <p>Diputados: {d.deputies}</p>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
