"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import connectDB from "@/lib/mogodb";
import User from "@/models/User";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/types";

export async function registerAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();

    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists",
        fieldErrors: { email: ["Email is already registered"] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created! You can now sign in.",
    };
  } catch (error) {
    console.error("registerAction error:", error);
    return {
      success: false,
      message: "Registration failed. Please try again.",
    };
  }
}

export async function loginAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const callbackUrl = String(formData.get("callbackUrl") ?? "/");
  const safeRedirect = callbackUrl.startsWith("/") ? callbackUrl : "/";

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let signedIn = false;

  try {
    await signIn("credentials", {
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      redirect: false,
    });
    signedIn = true;
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return {
          success: false,
          message: "Invalid email or password",
        };
      }
      console.error("AuthError in loginAction:", error.type, error.message);
      return {
        success: false,
        message: "Authentication error. Check AUTH_SECRET in .env.local.",
      };
    }
    console.error("loginAction error:", error);
    return {
      success: false,
      message: "Sign in failed. Please try again.",
    };
  }

  if (signedIn) {
    redirect(safeRedirect);
  }

  return { success: false, message: "Sign in failed" };
}

export async function googleSignInAction(formData: FormData) {
  const callbackUrl = String(formData.get("callbackUrl") ?? "/");
  const safeRedirect = callbackUrl.startsWith("/") ? callbackUrl : "/";
  await signIn("google", { redirectTo: safeRedirect });
}
