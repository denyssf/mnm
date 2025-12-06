"use client"

import { useState, useRef } from "react";
import Image from "next/image";
import { UploadCloud, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

async function uploadFile(file: File): Promise<{ imageUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('http://127.0.0.1:3001/products/addons/upload-image', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Falha ao enviar a imagem.');
  }
  return response.json();
}

interface AddonImageUploaderProps {
  value: string | null | undefined;
  onChange: (url: string | null) => void;
}

const DEFAULT_IMAGE_URL = 'http://127.0.0.1:3001/uploads/item_sem_imagem.png';

export function AddonImageUploader({ value, onChange }: AddonImageUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const { imageUrl } = await uploadFile(file);
      onChange(imageUrl);
      toast.success("Imagem do adicional enviada!");
    } catch (error) {
      toast.error("Falha ao enviar imagem do adicional.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    onChange(null);
  };
  
  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      
      <div className="flex items-center gap-2">
        <div className="relative w-20 h-20 rounded-md border p-1 flex-shrink-0">
            <Image 
              src={value || DEFAULT_IMAGE_URL} 
              alt="Preview" 
              layout="fill" 
              objectFit="cover" 
              className="rounded-sm"
              onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE_URL }}
            />
            {value && (
                <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full z-10"
                    onClick={handleRemoveImage}
                >
                    <X className="h-3 w-3" />
                </Button>
            )}
        </div>
        <Button 
          type="button" 
          variant="outline" 
          className="w-full" 
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <UploadCloud className="h-4 w-4 mr-2" />}
          {value ? "Alterar" : "Enviar"}
        </Button>
      </div>
    </div>
  );
}