/*
  Warnings:

  - A unique constraint covering the columns `[PublicToken]` on the table `Invoice` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "PublicToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_PublicToken_key" ON "Invoice"("PublicToken");
