import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.email || !body.password) {
      return Response.json({ error: "Email and password are required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      return Response.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const passwordMatches = await bcrypt.compare(body.password, user.password);
    if (!passwordMatches) {
      return Response.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = signToken(user.id);

    return Response.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        points: user.points,
        gardenTiles: JSON.parse(user.gardenTiles),
        completedTasks: JSON.parse(user.completedTasks),
      },
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to log in" }, { status: 500 });
  }
}