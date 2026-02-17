import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { modelSchema } from "@/lib/validation";

export async function GET() {
  const models = await prisma.model.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: {
        select: { name: true, email: true },
      },
    },
    take: 30,
  });

  return NextResponse.json(models);
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = modelSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid model payload" }, { status: 400 });
    }

    const created = await prisma.model.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        format: parsed.data.format,
        fileUrl: parsed.data.fileUrl,
        ownerId: session.user.id,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Create model failed", error);
    return NextResponse.json({ error: "Could not save model to database" }, { status: 500 });
  }
}
