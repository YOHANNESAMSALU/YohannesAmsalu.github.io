import { contentSchema, type Inquiry } from "./schema.js";
import { query } from "./db.js";
export async function getContentRecord() {
  const { rows } = await query(
    "SELECT payload, revision FROM portfolio_content WHERE id = ?",
    ["main"],
  );
  if (!rows[0])
    throw new Error(
      "Portfolio content is missing. Insert the main row using MySQL Workbench.",
    );
  return {
    content: contentSchema.parse(JSON.parse(String(rows[0].payload))),
    revision: Number(rows[0].revision),
  };
}
export async function getPublicContent() {
  const { content } = await getContentRecord();
  return {
    ...content,
    projects: content.projects.filter((project) => project.published),
  };
}
export async function getInquiries() {
  const { rows } = await query(
    "SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 500",
  );
  return rows as unknown as Inquiry[];
}
