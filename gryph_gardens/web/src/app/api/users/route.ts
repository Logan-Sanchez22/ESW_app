import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

/**
 * GET /api/users
 * Returns all users (excluding passwords)
 */
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        role: true,
      },
    });

    // Remove password before returning
    const safeUsers = users.map(({ password, ...user }) => user);

    return Response.json(safeUsers);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users
 * Creates a new user (default role: Player)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.email || !body.username || !body.password) {
      return Response.json(
        { error: "Email, username, and password are required" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: body.email },
          { username: body.username },
        ],
      },
    });

    if (existingUser) {
      return Response.json(
        { error: "Email or username already in use" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(body.password, 10);

    // Get Player role
    const playerRole = await prisma.role.findUnique({
      where: { name: "Player" },
    });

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
        role: {
          connect: { id: playerRole.id },
        },
      },
      include: {
        role: true,
      },
    });

    // Remove password before returning
    const { password, ...safeUser } = user;

    return Response.json(safeUser, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}