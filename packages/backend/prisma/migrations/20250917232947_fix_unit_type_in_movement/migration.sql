/*
  Warnings:

  - Changed the type of `unit` on the `StockMovement` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "public"."StockMovement" DROP COLUMN "unit",
ADD COLUMN     "unit" "public"."WeightUnit" NOT NULL;
