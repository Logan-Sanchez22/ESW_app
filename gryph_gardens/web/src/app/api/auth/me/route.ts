import { prisma } from "@/lib/prisma";
import { getUserIdFromRequest } from "@/lib/auth";

export async function GET(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return Response.json({ error: "Invalid or missing token" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  return Response.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      points: user.points,
      gardenTiles: JSON.parse(user.gardenTiles),
      completedTasks: JSON.parse(user.completedTasks),
    },
  });
}