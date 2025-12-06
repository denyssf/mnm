-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "availableDays" SET DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6]::INTEGER[];
