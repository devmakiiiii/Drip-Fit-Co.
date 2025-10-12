-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sku" TEXT NOT NULL,
    "barcode" TEXT,
    "categoryId" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "minStock" INTEGER NOT NULL DEFAULT 5,
    "maxStock" INTEGER,
    "currentStock" INTEGER NOT NULL DEFAULT 0,
    "unitCost" REAL NOT NULL,
    "sellingPrice" REAL NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_items" ("barcode", "categoryId", "createdAt", "currentStock", "description", "id", "isActive", "maxStock", "minStock", "name", "sellingPrice", "sku", "unit", "unitCost", "updatedAt") SELECT "barcode", "categoryId", "createdAt", "currentStock", "description", "id", "isActive", "maxStock", "minStock", "name", "sellingPrice", "sku", "unit", "unitCost", "updatedAt" FROM "items";
DROP TABLE "items";
ALTER TABLE "new_items" RENAME TO "items";
CREATE UNIQUE INDEX "items_sku_key" ON "items"("sku");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
