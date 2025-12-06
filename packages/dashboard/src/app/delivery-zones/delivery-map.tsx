"use client";

import "leaflet/dist/leaflet.css";
import { LatLngExpression, Layer, StyleFunction } from "leaflet";
import { Feature, Geometry, GeoJsonObject } from "geojson";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";

interface DeliveryMapProps {
  geoJsonData: GeoJsonObject | null;
  onEachFeature: (feature: Feature<Geometry, any>, layer: Layer) => void;
  styleGeoJSON: StyleFunction;
}

const mapCenter: LatLngExpression = [-3.7926, -38.5159];

export default function DeliveryMap({
  geoJsonData,
  onEachFeature,
  styleGeoJSON,
}: DeliveryMapProps) {
  return (
    <MapContainer
      center={mapCenter}
      zoom={12}
      style={{ height: "100%", width: "100%" }}
      // --- CORREÇÃO APLICADA AQUI ---
      // Atribuímos um z-index baixo para o mapa, garantindo que os modais (que têm z-index alto por padrão) apareçam na frente.
      className="z-10"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {geoJsonData && geoJsonData.type === "FeatureCollection" && (
        <GeoJSON
          data={geoJsonData}
          style={styleGeoJSON}
          onEachFeature={onEachFeature}
          key={JSON.stringify(geoJsonData)} // Chave para forçar re-renderização se necessário
        />
      )}
    </MapContainer>
  );
}