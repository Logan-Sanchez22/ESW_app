/*
  Warnings:

  - Added the required column `completedTasks` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gardenTiles` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `User` ADD COLUMN `completedTasks` TEXT NOT NULL,
    ADD COLUMN `gardenTiles` TEXT NOT NULL,
    ADD COLUMN `points` INTEGER NOT NULL DEFAULT 0;
