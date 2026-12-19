import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
    try {
        const videos = await prisma.video.findMany({
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(videos);
    } catch (error) {
        return NextResponse.json(
            { error: "Error fetching videos" },
            { status: 500 },
        );
    } finally {
        await prisma.$disconnect();
    }
}

/*
This is a Next.js API route that fetches all videos from database and sends them back as JSON
creates a new instance of the Prisma Client, which is your database gateway when using Prisma ORM.
prisma.video.findMany(...) fetches all rows from the Video table.
orderBy: { createdAt: "desc" } sorts them with the newest first.
NextResponse.json(videos) sends the result back to the client as JSON.
*/
