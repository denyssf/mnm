"use client";

import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import { Layer, StyleFunction } from "leaflet";
import dynamic from "next/dynamic";
import { Feature, Geometry, GeoJsonObject } from "geojson";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { DeliveryZone } from "@mnm/types";
import { getDeliveryZones, createDeliveryZone, updateDeliveryZone, deleteDeliveryZone } from "./delivery-zone-service";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ZoneForm } from "./zone-form";
import { DataTable } from "@/components/data-table";
import { getColumns } from "./columns";

const DeliveryMap = dynamic(() => import("./delivery-map"), {
  ssr: false,
  loading: () => <div className="flex h-full w-full items-center justify-center bg-muted"><Loader2 className="h-8 w-8 animate-spin" /></div>,
});

export default function DeliveryZonesPage() {
  const [geoJsonData, setGeoJsonData] = useState<GeoJsonObject | null>(null);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [zoneToEdit, setZoneToEdit] = useState<DeliveryZone | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const geoJsonResponse = await fetch("/municipio_fortaleza.geojson");
      const geoJson = await geoJsonResponse.json();
      setGeoJsonData(geoJson);

      const savedZones = await getDeliveryZones();
      setZones(savedZones);
    } catch (error) {
      toast.error("Não foi possível carregar os dados.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = (zone: DeliveryZone | null = null) => {
    const existingZoneData = zone ? zones.find(z => z.name === zone.name) : null;
    setZoneToEdit(existingZoneData || zone);
    setIsDialogOpen(true);
  };
  
  const onEachFeature = (feature: Feature<Geometry, any>, layer: Layer) => {
    layer.on({
      click: () => {
        const zoneName = feature.properties.name;
        setSelectedName(zoneName);
        const existingZone = zones.find(z => z.name === zoneName);
        // --- CORREÇÃO APLICADA AQUI ---
        // Adicionamos createdAt e updatedAt para satisfazer o tipo DeliveryZone
        handleOpenDialog(existingZone || { id: '', name: zoneName, deliveryFee: 0, isActive: false, createdAt: new Date(), updatedAt: new Date() });
      },
    });
  };

  const styleGeoJSON: StyleFunction = (feature) => {
    if (!feature) return {};
    const zoneName = feature.properties.name;
    const zoneConfig = zones.find(z => z.name === zoneName);

    if (zoneName === selectedName) return { color: "#0ea5e9", weight: 3, fillOpacity: 0.6 };
    if (zoneConfig?.isActive) return { color: "#22c55e", weight: 2, fillOpacity: 0.5 };
    return { color: "#6b7280", weight: 1, fillOpacity: 0.3 };
  };

  const handleDelete = async (zone: DeliveryZone) => {
    if (confirm(`Tem certeza que deseja apagar o bairro ${zone.name}?`)) {
      try {
        await deleteDeliveryZone(zone.id);
        toast.success("Bairro apagado com sucesso!");
        fetchData();
      } catch (error) {
        toast.error("Falha ao apagar o bairro.");
      }
    }
  };

  const handleFormSubmit = async (data: any) => {
    setIsSaving(true);
    const payload = {
        name: zoneToEdit?.name || data.name,
        ...data
    }
    try {
      if (zoneToEdit && zoneToEdit.id) {
        await updateDeliveryZone(zoneToEdit.id, payload);
        toast.success("Bairro atualizado com sucesso!");
      } else {
        await createDeliveryZone(payload);
        toast.success("Bairro criado com sucesso!");
      }
      setIsDialogOpen(false);
      setZoneToEdit(null);
      fetchData();
    } catch (error) {
      toast.error("Falha ao salvar o bairro.");
    } finally {
      setIsSaving(false);
    }
  };

  const columns = getColumns(handleOpenDialog, handleDelete);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Zonas de Entrega</h1>
        <p className="text-muted-foreground">Clique em um bairro no mapa ou adicione um novo pela tabela.</p>
      </div>
      
      <div className="h-[400px] w-full rounded-md overflow-hidden border">
        {isLoading ? (
             <div className="flex h-full w-full items-center justify-center bg-muted"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : (
            <DeliveryMap
                geoJsonData={geoJsonData}
                onEachFeature={onEachFeature}
                styleGeoJSON={styleGeoJSON}
                key={JSON.stringify(zones)} 
            />
        )}
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Bairros Configurados</h2>
          <Button onClick={() => handleOpenDialog()}>Adicionar Bairro Manualmente</Button>
        </div>
        {isLoading ? (
          <div className="flex h-64 w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : (
          <DataTable columns={columns} data={zones} />
        )}
      </div>

    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{zoneToEdit?.id ? `Editar Bairro: ${zoneToEdit.name}` : "Adicionar Novo Bairro"}</DialogTitle>
          </DialogHeader>
          <ZoneForm 
            zone={zoneToEdit}
            onSubmit={handleFormSubmit}
            isSaving={isSaving}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}