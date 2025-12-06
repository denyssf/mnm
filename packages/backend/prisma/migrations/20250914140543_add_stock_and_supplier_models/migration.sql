-- CreateEnum
CREATE TYPE "public"."StockUnit" AS ENUM ('G', 'KG', 'UN');

-- CreateEnum
CREATE TYPE "public"."StockProductType" AS ENUM ('VERDURAS', 'LEGUMES', 'FRUTAS', 'CEREAIS', 'RAIZES_E_TUBERCULOS', 'CARNES', 'OVOS', 'LEITE_E_DERIVADOS', 'OLEAGINOSAS_E_SEMENTES', 'BEBIDAS', 'OLEOS_E_GORDURAS', 'MOLHOS_PRONTOS', 'SUCOS_PRONTOS');

-- CreateTable
CREATE TABLE "public"."Supplier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "cnpj" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StockItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" "public"."StockUnit" NOT NULL,
    "totalValue" DOUBLE PRECISION NOT NULL,
    "expiryDate" TIMESTAMP(3),
    "isNonPerishable" BOOLEAN NOT NULL DEFAULT false,
    "productType" "public"."StockProductType" NOT NULL,
    "supplierId" TEXT NOT NULL,
    "minQuantityAlert" DOUBLE PRECISION,
    "minExpiryAlertDays" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StockItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_name_key" ON "public"."Supplier"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_cnpj_key" ON "public"."Supplier"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "StockItem_name_key" ON "public"."StockItem"("name");

-- AddForeignKey
ALTER TABLE "public"."StockItem" ADD CONSTRAINT "StockItem_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "public"."Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
