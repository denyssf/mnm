"use client"

import { useForm, Control, FieldArrayWithId, UseFieldArrayAppend, UseFieldArrayRemove, UseFieldArrayUpdate } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Plus, Trash2 } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Switch } from "@/components/ui/switch"
import { AddonList } from "./addon-list"
import { ProductFormValues } from "./product-form"

const newGroupSchema = z.object({
  name: z.string().min(1, "O nome do grupo é obrigatório."),
})
type NewGroupFormValues = z.infer<typeof newGroupSchema>;

interface AddonManagerProps {
  control: Control<ProductFormValues>;
  groups: FieldArrayWithId<ProductFormValues, "addonGroups", "id">[];
  append: UseFieldArrayAppend<ProductFormValues, "addonGroups">;
  remove: UseFieldArrayRemove;
  update: UseFieldArrayUpdate<ProductFormValues, "addonGroups">;
}

export function AddonManager({ control, groups, append, remove }: AddonManagerProps) {
  const newGroupForm = useForm<NewGroupFormValues>({
    resolver: zodResolver(newGroupSchema),
    defaultValues: { name: "" },
  })

  const handleAddGroup = (values: NewGroupFormValues) => {
    append({
      name: values.name,
      required: false,
      minQuantity: 1,
      maxQuantity: 1,
      addons: [],
    })
    newGroupForm.reset();
  }

  return (
    <div className="space-y-4">
      <Accordion type="multiple" className="w-full">
        {groups.map((group, index) => (
          <AccordionItem key={group.id} value={group.id}>
            <AccordionTrigger className="flex justify-between">
              <span>{group.name}</span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-4 bg-muted/50 rounded-md space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={control} name={`addonGroups.${index}.minQuantity`} render={({ field }) => (<FormItem><FormLabel>Mínimo</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 1)} /></FormControl></FormItem>)}/>
                    <FormField control={control} name={`addonGroups.${index}.maxQuantity`} render={({ field }) => (<FormItem><FormLabel>Máximo</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 1)}/></FormControl></FormItem>)}/>
                </div>
                 <FormField control={control} name={`addonGroups.${index}.required`} render={({ field }) => (<FormItem className="flex items-center gap-2 space-y-0"><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel>Obrigatório</FormLabel></FormItem>)}/>
                
                <AddonList control={control} groupIndex={index} />

                <div className="flex justify-end pt-4">
                    <Button type="button" variant="destructive" size="sm" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4 mr-2"/> Remover Grupo
                    </Button>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      
      <div className="p-4 border-t">
        <Form {...newGroupForm}>
          <div className="flex items-start gap-2">
            <FormField
              control={newGroupForm.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <FormControl>
                    <Input placeholder="Nome do novo grupo (Ex: Molhos)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="button" onClick={newGroupForm.handleSubmit(handleAddGroup)}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Grupo
            </Button>
          </div>
        </Form>
      </div>
    </div>
  )
}