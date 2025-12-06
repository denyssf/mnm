"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { UploadCloud, X, Image as ImageIcon } from "lucide-react"
import Image from "next/image"

interface ImageUploaderProps {
  initialImageUrl?: string | null
  onFileChange: (file: File | null) => void
}

const DEFAULT_IMAGE_URL = 'http://127.0.0.1:3001/uploads/item_sem_imagem.png';

export function ImageUploader({ initialImageUrl, onFileChange }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setPreview(initialImageUrl || null);
  }, [initialImageUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
      onFileChange(file)
    }
  }

  const handleRemoveImage = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    setPreview(null)
    onFileChange(null) 
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const displayUrl = preview || initialImageUrl;

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />

      <div className="relative w-full h-48 rounded-lg border bg-muted flex items-center justify-center">
        <Image
          src={displayUrl || DEFAULT_IMAGE_URL}
          alt="Preview do produto"
          layout="fill"
          objectFit="contain"
          className="rounded-lg"
          onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE_URL }} // Fallback extra caso a URL quebre
        />
        {displayUrl && (
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 h-7 w-7 rounded-full z-10"
            onClick={handleRemoveImage}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full mt-2"
        onClick={triggerFileInput}
      >
        <UploadCloud className="h-4 w-4 mr-2" />
        {displayUrl ? "Alterar Imagem" : "Enviar Imagem"}
      </Button>
    </div>
  )
}