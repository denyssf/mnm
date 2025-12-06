"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';

// Corrige um problema comum com o ícone padrão do Leaflet no Next.js
const customIcon = new Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41],
});

interface OrderMapProps {
  address: string;
}

export function OrderMap({ address }: OrderMapProps) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  useEffect(() => {
    const geocodeAddress = async () => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address + ', Fortaleza, Ceará, Brazil')}`);
        const data = await response.json();
        if (data && data.length > 0) {
          setPosition([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
        } else {
          console.error("Endereço não encontrado.");
        }
      } catch (error) {
        console.error("Erro ao buscar coordenadas:", error);
      }
    };
    geocodeAddress();
  }, [address]);

  if (!position) {
    return <div className="h-full w-full bg-muted flex items-center justify-center"><p>Carregando mapa...</p></div>;
  }

  return (
    <MapContainer center={position} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position} icon={customIcon}>
        <Popup>
          {address}
        </Popup>
      </Marker>
    </MapContainer>
  );
}