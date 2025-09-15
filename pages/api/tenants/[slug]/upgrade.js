import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Only admins can upgrade tenants
  if (session.user.role !== "Admin") {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }

  const { slug } = req.query;

  // Verify the tenant belongs to the user
  if (session.user.tenant.slug !== slug) {
    return res.status(403).json({ error: "Forbidden: Cannot upgrade other tenants" });
  }

  if (req.method === "POST") {
    try {
      const tenant = await prisma.tenant.update({
        where: {
          slug: slug,
        },
        data: {
          plan: "Pro",
        },
      });

      return res.status(200).json({ message: "Tenant upgraded to Pro plan" });
    } catch (error) {
      return res.status(500).json({ error: "Failed to upgrade tenant" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}