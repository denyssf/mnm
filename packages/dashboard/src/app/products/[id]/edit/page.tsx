import ProductForm from "../../product-form"; // <-- CORREÇÃO APLICADA AQUI
import { getProduct } from "../../product-service";

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const product = await getProduct(params.id);

  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Editar Produto</h1>
        <p className="text-muted-foreground">Altere os detalhes do produto.</p>
      </div>
      <ProductForm product={product} />
    </div>
  );
}