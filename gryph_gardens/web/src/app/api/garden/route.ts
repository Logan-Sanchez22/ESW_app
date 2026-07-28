import { prisma } from "@/lib/prisma";
import { getUserIdFromRequest } from "@/lib/auth";

export async function PUT(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return Response.json({ error: "Invalid or missing token" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        points: body.points,
        gardenTiles: JSON.stringify(body.gardenTiles ?? []),
        completedTasks: JSON.stringify(body.completedTasks ?? {}),
      },
    });

    return Response.json({
      user: {
        id: user.id,
        points: user.points,
        gardenTiles: JSON.parse(user.gardenTiles),
        completedTasks: JSON.parse(user.completedTasks),
      },
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to save garden" }, { status: 500 });
  }
}