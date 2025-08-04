import { pgTable,integer,varchar, timestamp, boolean } from "drizzle-orm/pg-core";

export const assignmentTable = pgTable('assignments', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer().notNull(),
  title: varchar({length:255}).notNull(),
  description : varchar({length:255}),
  dueDate : timestamp().notNull(),
  isCompleted: boolean().default(false),
  remindAt : timestamp(),
  createdAt : timestamp().defaultNow(),
});