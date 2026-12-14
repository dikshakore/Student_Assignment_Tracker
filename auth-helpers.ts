
import { cookies } from "next/headers";
import { verifyToken } from "./auth";
import connectDB from "./mongodb";
import User from "@/models/User";

type AuthUser = {
  userId: string;
  role: string;
};

type AuthSuccess = {
  authorized: true;
  user: AuthUser;
};

type AuthFailure = {
  authorized: false;
  status: 401 | 403;
  message: string;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return null;
    }

    const payload = await verifyToken(token);

    if (
      !payload ||
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    await connectDB();

    const dbUser = await User.findById(payload.userId).select(
      "_id role isActive"
    );

    if (!dbUser) {
      return null;
    }

    // Block only deactivated student and teacher accounts
    if (
      ["student", "teacher"].includes(dbUser.role) &&
      dbUser.isActive === false
    ) {
      return null;
    }

    return {
      userId: dbUser._id.toString(),
      role: dbUser.role,
    };
  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
}

export async function requireRole(
  allowedRoles: string[]
): Promise<AuthSuccess | AuthFailure> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      authorized: false,
      status: 401,
      message: "Please login first or your account is deactivated",
    };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      authorized: false,
      status: 403,
      message: "Access denied",
    };
  }

  return {
    authorized: true,
    user,
  };
}
