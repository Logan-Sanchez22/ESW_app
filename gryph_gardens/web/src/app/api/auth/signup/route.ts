import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.email || !body.username || !body.password) {
      return Response.json(
        { error: "Email, username, and password are required" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email: body.email }, { username: body.username }] },
    });

    if (existingUser) {
      return Response.json({ error: "Email or username already in use" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);

    const playerRole = await prisma.role.findUnique({ where: { name: "Player" } });
    if (!playerRole) {
      return Response.json(
        { error: "Player role not found. Did you seed the database?" },
        { status: 500 }
      );
    }

    const user = await prisma.user.create({
      data: {
        email: body.email,
        username: body.username,
        password: hashedPassword,
        gardenTiles: "[]",
        completedTasks: "{}",
        role: { connect: { id: playerRole.id } },
      },
    });

    const token = signToken(user.id);

    return Response.json(
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          points: user.points,
          gardenTiles: JSON.parse(user.gardenTiles),
          completedTasks: JSON.parse(user.completedTasks),
        },
      },
      { status: 201 }
    );
} catch (error) {
    console.error(error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to sign up" },
      { status: 500 }
    );
  }
}