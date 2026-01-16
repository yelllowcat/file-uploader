-- AlterTable
ALTER TABLE "File" ADD COLUMN     "mimeType" TEXT NOT NULL DEFAULT 'application/octet-stream',
ADD COLUMN     "publicId" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "resourceType" TEXT NOT NULL DEFAULT 'raw';
