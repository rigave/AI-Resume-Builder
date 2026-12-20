-- Google OAuth support. Existing email/password accounts keep a null googleId
-- and are linked automatically the first time they sign in with Google using
-- the same verified email address.
ALTER TABLE "User" ADD COLUMN "googleId" TEXT;

CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");
