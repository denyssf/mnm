-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('AVAILABLE', 'PAUSED', 'SOLD_OUT');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "availableDays" INTEGER[],
ADD COLUMN     "status" "ProductStatus" NOT NULL DEFAULT 'AVAILABLE';
