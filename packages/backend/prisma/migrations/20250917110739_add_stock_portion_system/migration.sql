/*
  Warnings:

  - The primary key for the `ProductComponent` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `quantityUsed` on the `ProductComponent` table. All the data in the column will be lost.
  - You are about to drop the column `stockItemId` on the `ProductComponent` table. All the data in the column will be lost.
  - You are about to drop the column `soldByWeightUnit` on the `StockItem` table. All the data in the column will be lost.
  - You are about to drop the column `soldByWeightValue` on the `StockItem` table. All the data in the column will be lost.
  - Added the required column `stockPortionId` to the `ProductComponent` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "public"."WeightUnit" ADD VALUE 'UN';

-- DropForeignKey
ALTER TABLE "public"."ProductComponent" DROP CONSTRAINT "ProductComponent_stockItemId_fkey";

-- AlterTable
ALTER TABLE "public"."ProductComponent" DROP CONSTRAINT "ProductComponent_pkey",
DROP COLUMN "quantityUsed",
DROP COLUMN "stockItemId",
ADD COLUMN     "stockPortionId" TEXT NOT NULL,
ADD CONSTRAINT "ProductComponent_pkey" PRIMARY KEY ("productId", "stockPortionId");

-- AlterTable
ALTER TABLE "public"."StockItem" DROP COLUMN "soldByWeightUnit",
DROP COLUMN "soldByWeightValue";

-- CreateTable
CREATE TABLE "public"."StockPortion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" "public"."WeightUnit" NOT NULL,
    "stockItemId" TEXT NOT NULL,

    CONSTRAINT "StockPortion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StockPortion_name_stockItemId_key" ON "public"."StockPortion"("name", "stockItemId");

-- AddForeignKey
ALTER TABLE "public"."StockPortion" ADD CONSTRAINT "StockPortion_stockItemId_fkey" FOREIGN KEY ("stockItemId") REFERENCES "public"."StockItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductComponent" ADD CONSTRAINT "ProductComponent_stockPortionId_fkey" FOREIGN KEY ("stockPortionId") REFERENCES "public"."StockPortion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
