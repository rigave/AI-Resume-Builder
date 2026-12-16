-- Store the transparent photo cut-out and the chosen fill for background removal.
ALTER TABLE "Resume" ADD COLUMN "photoCutoutUrl" TEXT;
ALTER TABLE "Resume" ADD COLUMN "photoBg" TEXT NOT NULL DEFAULT 'original';
