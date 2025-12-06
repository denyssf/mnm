-- AlterTable
ALTER TABLE "public"."Promotion" ADD COLUMN     "isFreeShipping" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "minSpendForFreeShipping" DOUBLE PRECISION;
