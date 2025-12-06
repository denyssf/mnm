import { getProducts } from "./product-service";
import { ProductTable } from "./product-table";

export default async function ProductsPage() {
  const initialProducts = await getProducts();

  return (
    <div className="container mx-auto py-10">
      <ProductTable initialProducts={initialProducts} />
    </div>
  );
}