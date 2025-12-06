"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FinancialEntryType, Prisma } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

// Tipos
type FinancialCategory = Prisma.FinancialCategoryGetPayload<{}>;
type FinancialEntry = Prisma.FinancialEntryGetPayload<{ include: { category: true } }>;

// Schema de validação
const formSchema = z.object({
  description: z.string().min(2, "A descrição é obrigatória."),
  amount: z.coerce.number().min(0.01, "O valor deve ser maior que zero."),
  type: z.nativeEnum(FinancialEntryType),
  categoryId: z.string().min(1, "A categoria é obrigatória."),
  date: z.date({ required_error: "A data é obrigatória." }),
});

const API_BASE_URL = 'http://localhost:3001';

export default function FinancialPage() {
  const [entries, setEntries] = useState<FinancialEntry[]>([]);
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: FinancialEntryType.EXPENSE,
      date: new Date(),
    }
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [entriesRes, categoriesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/financial/entries`, { cache: 'no-store' }),
        fetch(`${API_BASE_URL}/financial/categories`, { cache: 'no-store' }),
      ]);
      const entriesData = await entriesRes.json();
      const categoriesData = await categoriesRes.json();
      setEntries(entriesData);
      setCategories(categoriesData);
    } catch (error) {
      toast.error("Falha ao carregar dados financeiros.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await fetch(`${API_BASE_URL}/financial/entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("Falha ao criar lançamento.");
      toast.success("Lançamento financeiro criado com sucesso!");
      setIsDialogOpen(false);
      form.reset({ type: FinancialEntryType.EXPENSE, date: new Date() });
      fetchData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    }
  };

  const entryType = form.watch('type');
  const filteredCategories = categories.filter(c => c.type === entryType);

  const summary = entries.reduce((acc, entry) => {
    if (entry.type === 'INCOME') {
      acc.income += entry.amount;
    } else {
      acc.expense += entry.amount;
    }
    return acc;
  }, { income: 0, expense: 0 });
  const balance = summary.income - summary.expense;

  const formatCurrency = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold">Financeiro</h1>
            <p className="text-muted-foreground">Controle suas entradas, saídas e veja a saúde do seu negócio.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button><PlusCircle className="h-4 w-4 mr-2" /> Novo Lançamento</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Novo Lançamento Financeiro</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="description" render={({ field }) => ( <FormItem> <FormLabel>Descrição</FormLabel> <FormControl><Input placeholder="Ex: Compra de tomates" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                        <FormField control={form.control} name="amount" render={({ field }) => ( <FormItem> <FormLabel>Valor</FormLabel> <FormControl><Input type="number" step="0.01" placeholder="R$ 0,00" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                        <FormField control={form.control} name="type" render={({ field }) => ( <FormItem> <FormLabel>Tipo</FormLabel> <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="EXPENSE">Saída / Custo</SelectItem><SelectItem value="INCOME">Entrada / Venda</SelectItem></SelectContent></Select> <FormMessage /> </FormItem> )}/>
                        <FormField control={form.control} name="categoryId" render={({ field }) => ( <FormItem> <FormLabel>Categoria</FormLabel> <Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione uma categoria..." /></SelectTrigger></FormControl><SelectContent> {filteredCategories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)} </SelectContent></Select> <FormMessage /> </FormItem> )}/>
                        <FormField control={form.control} name="date" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data do Lançamento</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className="font-normal justify-start">{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)}/>
                        <DialogFooter>
                            <Button type="submit" disabled={form.formState.isSubmitting}>Salvar Lançamento</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
      </div>
      
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="entries">Todos os Lançamentos</TabsTrigger>
          <TabsTrigger value="categories">Gerir Categorias</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-6">
            <div className="grid gap-4 md:grid-cols-3">
                <Card><CardHeader><CardTitle>Total de Entradas</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-green-600">{formatCurrency(summary.income)}</p></CardContent></Card>
                <Card><CardHeader><CardTitle>Total de Saídas</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-red-600">{formatCurrency(summary.expense)}</p></CardContent></Card>
                <Card><CardHeader><CardTitle>Saldo</CardTitle></CardHeader><CardContent><p className={cn("text-2xl font-bold", balance >= 0 ? 'text-blue-600' : 'text-red-600')}>{formatCurrency(balance)}</p></CardContent></Card>
            </div>
        </TabsContent>
        <TabsContent value="entries" className="mt-6">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                    <TableRow><TableHead>Descrição</TableHead><TableHead>Categoria</TableHead><TableHead>Data</TableHead><TableHead className="text-right">Valor</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && <TableRow><TableCell colSpan={4} className="h-24 text-center">A carregar...</TableCell></TableRow>}
                    {!isLoading && entries.map(entry => (
                        <TableRow key={entry.id}>
                            <TableCell className="font-medium">{entry.description}</TableCell>
                            <TableCell><Badge variant="outline">{entry.category.name}</Badge></TableCell>
                            <TableCell>{format(new Date(entry.date), "dd/MM/yyyy")}</TableCell>
                            <TableCell className={cn("text-right font-bold", entry.type === 'INCOME' ? 'text-green-600' : 'text-red-600')}>
                                {entry.type === 'EXPENSE' && '- '}{formatCurrency(entry.amount)}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="categories" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>Categorias Financeiras</CardTitle>
                    <CardDescription>Use estas categorias para organizar suas entradas e saídas. (Funcionalidade de CRUD a ser implementada)</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>Em breve...</p>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}