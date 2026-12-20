"use client";

import { Circle, CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from "react-leaflet";
import { distanceKm, station, type ParkingSpot, type Vendor } from "@/lib/data";

type Props = { vendors: Vendor[]; spots?: ParkingSpot[]; activeSpot?: string };

export default function StationMap({ vendors, spots = [], activeSpot }: Props) {
  return (
    <MapContainer
      center={[station.lat, station.lng]}
      zoom={13}
      scrollWheelZoom={false}
      className="h-full min-h-[340px] w-full rounded-2xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      <Circle
        center={[station.lat, station.lng]}
        radius={5000}
        pathOptions={{ color: "#047857", weight: 1.5, fillColor: "#10b981", fillOpacity: 0.08, dashArray: "6 7" }}
      />
      <CircleMarker center={[station.lat, station.lng]} radius={10} pathOptions={{ color: "#ffffff", weight: 4, fillColor: "#047857", fillOpacity: 1 }}>
        <Tooltip direction="top" offset={[0, -8]} permanent>Voltway Riverfront</Tooltip>
        <Popup><strong>Voltway Riverfront</strong><br />8 fast chargers · 5 km service radius</Popup>
      </CircleMarker>
      {vendors.filter((vendor) => vendor.kind === "restaurant" && vendor.active).map((vendor) => {
        const distance = distanceKm(station.lat, station.lng, vendor.lat, vendor.lng);
        if (distance > 5) return null;
        return (
          <CircleMarker key={vendor.id} center={[vendor.lat, vendor.lng]} radius={8} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#65a30d", fillOpacity: 1 }}>
            <Popup>
              <strong>{vendor.name}</strong><br />
              {distance.toFixed(1)} km · {vendor.eta} min · ★ {vendor.rating}<br />
              {vendor.cuisine}
            </Popup>
          </CircleMarker>
        );
      })}
      {spots.map((spot) => (
        <CircleMarker
          key={spot.id}
          center={[spot.lat, spot.lng]}
          radius={activeSpot === spot.label ? 7 : 5}
          pathOptions={{
            color: activeSpot === spot.label ? "#047857" : "#ffffff",
            weight: 2,
            fillColor: spot.occupied ? "#ea580c" : "#64748b",
            fillOpacity: 1,
          }}
        >
          <Tooltip direction="bottom" offset={[0, 7]}>{spot.label}{spot.occupied ? " · occupied" : ""}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
