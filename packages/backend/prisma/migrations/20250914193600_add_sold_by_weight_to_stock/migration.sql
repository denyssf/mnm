-- CreateEnum
CREATE TYPE "public"."WeightUnit" AS ENUM ('G', 'MG');

-- AlterTable
ALTER TABLE "public"."StockItem" ADD COLUMN     "soldByWeightUnit" "public"."WeightUnit",
ADD COLUMN     "soldByWeightValue" DOUBLE PRECISION;
