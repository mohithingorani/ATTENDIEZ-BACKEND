import express from "express";
const app = express();
app.use(express.json());
import dotenv from "dotenv";
dotenv.config();
import { drizzle } from "drizzle-orm/node-postgres";
import { assignmentTable } from "./db/schema";
const db = drizzle(process.env.DATABASE_URL!);
import zod, { number } from "zod";

const dateRegex = /^\d{2}-\d{2}-\d{4}$/;

const Input = zod.object({
  userId: zod.number().nonoptional(),
  title: zod.string().nonempty(),
  date: zod.string().regex(dateRegex, "Date must be in DD-MM-YYYY format"),
});

function parseDate(dateString: string) {
  const [day, month, year] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date;
}

let daysBefore = 1;

function remindAt(dueDate: Date) {
  const remindDate = new Date(dueDate);
  remindDate.setDate(dueDate.getDate() - daysBefore);
  return remindDate;
}



app.post("/assignment", async (req, res) => {
  const { userId, title, date } = req.body;

  if (!userId || !title || !date) {
    console.log("missing credentials");
    return res.json({ error: "Missing Credentials" });
  }

  const check = Input.safeParse({ userId, title, date });

  if (!check.success) {
    return res.json({
      error: "Invalid values",
      details: check.error.name,
    });
  }
  try {
    //   const date = "10-08-2025";
    const newDate = parseDate(date);

    const assignment: typeof assignmentTable.$inferInsert = {
      userId: userId,
      title: title,
      dueDate: newDate,
      remindAt: remindAt(newDate),
    };
    await db.insert(assignmentTable).values(assignment);
    console.log("New user added");
    const users = await db.select().from(assignmentTable);
    console.log("Getting all assignments from database", users);
    res.json(users);
  } catch (error) {
    console.log(error);
    res.json({ error });
  }
});

app.listen(3000, () => {
  console.log("Server started at port 3000");
});
