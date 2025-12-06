"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createCategory, deleteCategory, getCategories, reorderCategories, updateCategory } from "../categories/category-service";
import { Trash2, Pencil, GripVertical } from "lucide-react";
import { Category } from "@mnm/types";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// --- CORREÇÃO APLICADA AQUI ---
// A interface que estava faltando foi adicionada de volta.
interface CategoryManagerProps {
  children: React.ReactNode;
  onCategoriesUpdate: () => void;
}

function SortableCategoryItem({ category, onStartEdit, onDelete }: { category: Category; onStartEdit: (cat: Category) => void; onDelete: (id: string) => void; }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between p-2 rounded-md border bg-card"
    >
      <div className="flex items-center gap-2">
        <button {...attributes} {...listeners} className="cursor-grab p-1">
          <GripVertical className="h-5 w-5 text-muted-foreground" />
        </button>
        <span>{category.name}</span>
      </div>
      <div className="flex items-center">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onStartEdit(category)}>
          <Pencil className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDelete(category.id)}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </div>
    </div>
  );
}

export function CategoryManager({ children, onCategoriesUpdate }: CategoryManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [isOrderChanged, setIsOrderChanged] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
  );

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const fetchedCategories = await getCategories();
      setCategories(fetchedCategories);
      setIsOrderChanged(false);
    } catch (error) {
       toast.error("Não foi possível carregar as categorias.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      fetchCategories();
    }
    setIsOpen(open);
    if (!open) {
        setEditingCategory(null);
        setNewCategoryName("");
        setIsOrderChanged(false);
    }
  };

  const handleStartEdit = (category: Category) => {
    setEditingCategory(category);
    setNewCategoryName(category.name);
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setNewCategoryName("");
  };

  const handleCreate = async () => {
    if (newCategoryName.trim().length < 2) return;
    try {
      await createCategory({ name: newCategoryName });
      toast.success("Categoria criada com sucesso!");
      setNewCategoryName("");
      await fetchCategories();
      onCategoriesUpdate();
    } catch (error) {
      toast.error("Falha ao criar categoria. Já existe uma com este nome?");
    }
  };

  const handleUpdate = async () => {
    if (!editingCategory || newCategoryName.trim().length < 2) return;
    try {
      await updateCategory(editingCategory.id, { name: newCategoryName });
      toast.success("Categoria atualizada com sucesso!");
      handleCancelEdit();
      await fetchCategories();
      onCategoriesUpdate();
    } catch (error) {
      toast.error("Falha ao atualizar categoria.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id);
      toast.success("Categoria excluída com sucesso!");
      await fetchCategories();
      onCategoriesUpdate();
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
      else toast.error("Ocorreu um erro desconhecido.");
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setCategories((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        setIsOrderChanged(true);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleSaveOrder = async () => {
    setIsSavingOrder(true);
    try {
      const categoryIds = categories.map(c => c.id);
      await reorderCategories(categoryIds);
      toast.success("Ordem salva com sucesso!");
      setIsOrderChanged(false);
      onCategoriesUpdate();
    } catch(error) {
      toast.error("Falha ao salvar a nova ordem.");
    } finally {
      setIsSavingOrder(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Gerenciar Categorias</DialogTitle>
          <DialogDescription>
            Arraste para reordenar. A ordem aqui será a mesma vista pelo cliente.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <Label>{editingCategory ? `Editando: ${editingCategory.name}`: "Nova Categoria"}</Label>
          <div className="flex gap-2">
            <Input
              id="name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={editingCategory ? "Novo nome" : "Ex: Pizzas"}
              disabled={isOrderChanged}
            />
            {editingCategory ? (
              <>
                <Button onClick={handleUpdate} disabled={isOrderChanged}>Salvar</Button>
                <Button variant="outline" onClick={handleCancelEdit} disabled={isOrderChanged}>Cancelar</Button>
              </>
            ) : (
              <Button onClick={handleCreate} disabled={isOrderChanged}>Adicionar</Button>
            )}
          </div>
          {isOrderChanged && <p className="text-xs text-amber-600">Salve a nova ordem antes de criar ou editar categorias.</p>}
        </div>

        <div className="mt-4">
          <h4 className="font-medium mb-2">Categorias Existentes</h4>
          <div className="max-h-[200px] overflow-y-auto space-y-2 pr-2">
            {isLoading ? <p>Carregando...</p> :
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={categories} strategy={verticalListSortingStrategy}>
                  {categories.map((category) => (
                    <SortableCategoryItem key={category.id} category={category} onStartEdit={handleStartEdit} onDelete={handleDelete} />
                  ))}
                </SortableContext>
              </DndContext>
            }
             {!isLoading && categories.length === 0 && (
                <p className="text-sm text-center text-muted-foreground p-4">Nenhuma categoria encontrada.</p>
            )}
          </div>
        </div>

        <DialogFooter>
          {isOrderChanged && (
            <Button onClick={handleSaveOrder} disabled={isSavingOrder}>
              {isSavingOrder ? "Salvando..." : "Salvar Ordem"}
            </Button>
          )}
          <Button variant="outline" onClick={() => setIsOpen(false)}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}