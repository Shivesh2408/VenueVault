"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { loginSchema, registerSchema, forgotPasswordSchema, LoginInput, RegisterInput, ForgotPasswordInput } from "../schemas/auth-schema";

export async function loginAction(data: LoginInput) {
  const validated = loginSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Invalid form credentials" };
  }

  const { email, password } = validated.data;

  try {
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (!existingUser || !existingUser.password) {
      return { success: false, error: "Invalid email or password" };
    }

    const passwordsMatch = await bcrypt.compare(password, existingUser.password);
    if (!passwordsMatch) {
      return { success: false, error: "Invalid email or password" };
    }

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    return { success: true, role: existingUser.role };
  } catch (err: unknown) {
    console.error("Login Error:", err);
    return { success: false, error: "An unexpected error occurred during authentication" };
  }
}

export async function registerAction(data: RegisterInput) {
  const validated = registerSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Invalid registration input" };
  }

  const { fullName, email, password, role } = validated.data;

  try {
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { success: false, error: "An account with this email already exists" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.user.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        role,
        isVerified: false,
      },
    });

    return { success: true, userId: newUser.id };
  } catch (err: unknown) {
    console.error("Registration Error:", err);
    return { success: false, error: "Failed to create user account" };
  }
}

export async function forgotPasswordAction(data: ForgotPasswordInput) {
  const validated = forgotPasswordSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, error: "Invalid email address" };
  }

  const { email } = validated.data;

  // Placeholder password reset email trigger
  const user = await db.user.findUnique({ where: { email } });
  if (user) {
    console.log(`[AUTH PLACEHOLDER] Password reset link sent to ${email}`);
  }

  return { success: true, message: "If an account exists, a password reset link has been dispatched." };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
