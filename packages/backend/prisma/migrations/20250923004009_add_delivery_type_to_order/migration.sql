-- CreateEnum
CREATE TYPE "public"."DeliveryType" AS ENUM ('DELIVERY', 'PICKUP');

-- AlterTable
ALTER TABLE "public"."Order" ADD COLUMN     "deliveryType" "public"."DeliveryType" NOT NULL DEFAULT 'DELIVERY',
ALTER COLUMN "deliveryAddress" DROP NOT NULL;
