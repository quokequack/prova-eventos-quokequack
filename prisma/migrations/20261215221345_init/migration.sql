-- CreateTable
CREATE TABLE "Local" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "cidade" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Evento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "vagas" INTEGER NOT NULL,
    "idLocal" INTEGER NOT NULL,
    CONSTRAINT "Evento_idLocal_fkey" FOREIGN KEY ("idLocal") REFERENCES "Local" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
