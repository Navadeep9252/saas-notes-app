import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const tenantId = session.user.tenant.id;

  if (req.method === "GET") {
    try {
      const notes = await prisma.note.findMany({
        where: {
          tenantId: tenantId,
        },
        include: {
          author: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return res.status(200).json(notes);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch notes" });
    }
  }

  if (req.method === "POST") {
    const { title, content } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    // Check note limit for free plan
    if (session.user.tenant.plan === "Free") {
      const noteCount = await prisma.note.count({
        where: {
          tenantId: tenantId,
        },
      });

      if (noteCount >= 3) {
        return res.status(403).json({ 
          error: "Free plan limit reached. Upgrade to Pro to add more notes." 
        });
      }
    }

    try {
      const note = await prisma.note.create({
        data: {
          title,
          content,
          tenantId: tenantId,
          authorId: session.user.id,
        },
      });

      return res.status(201).json(note);
    } catch (error) {
      return res.status(500).json({ error: "Failed to create note" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}