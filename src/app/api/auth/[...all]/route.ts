import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handleAuthRequest(
  method: "GET" | "POST",
  request: Request
): Promise<Response> {
  try {
    await connectMongo();
    const handlers = toNextJsHandler(getAuth());
    return await handlers[method](request);
  } catch (error) {
    console.error(`[Auth ${method}] error:`, error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Authentication service error.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleAuthRequest("GET", request);
}

export async function POST(request: Request) {
  return handleAuthRequest("POST", request);
}
