import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { getAuth } from "@/lib/auth";
import { connectMongo, getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await connectMongo();
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthenticated" },
        { status: 401 }
      );
    }

    const db = getDatabase();
    const usersCol = db.collection("users");

    let dbUser = null;
    if (ObjectId.isValid(session.user.id)) {
      dbUser = await usersCol.findOne({ _id: new ObjectId(session.user.id) });
    }
    if (!dbUser && session.user.email) {
      dbUser = await usersCol.findOne({
        email: session.user.email.toLowerCase(),
      });
    }

    if (!dbUser) {
      return NextResponse.json(
        { success: false, message: "User record not found" },
        { status: 401 }
      );
    }

    const userProfile = {
      id: dbUser._id.toString(),
      name: String(dbUser.name || session.user.name || ""),
      email: String(dbUser.email || session.user.email || ""),
      image: String(dbUser.image || session.user.image || ""),
      role: (dbUser.role === "admin" ? "admin" : "customer") as
        | "admin"
        | "customer",
      isBlocked: Boolean(dbUser.isBlocked),
      phone: String(dbUser.phone || ""),
    };

    if (userProfile.isBlocked) {
      return NextResponse.json(
        {
          success: false,
          code: "USER_BLOCKED",
          message:
            "Your account has been blocked by the administrator. Please contact support.",
          user: userProfile,
        },
        { status: 403 }
      );
    }

    const jwtSecret = process.env.JWT_SECRET?.trim();
    if (!jwtSecret) {
      return NextResponse.json(
        { success: false, message: "JWT_SECRET is not configured." },
        { status: 500 }
      );
    }

    const token = jwt.sign(
      {
        sub: userProfile.id,
        email: userProfile.email,
        role: userProfile.role,
      },
      jwtSecret,
      { expiresIn: "1h" }
    );

    return NextResponse.json({
      success: true,
      token,
      user: userProfile,
    });
  } catch (error) {
    console.error("Token bridge error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to verify authentication session." },
      { status: 500 }
    );
  }
}
