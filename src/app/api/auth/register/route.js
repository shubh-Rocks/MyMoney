import { AppError } from "@/errors/app-error";
import { authService } from "@/services/auth.service";
import { registerSchema } from "@/validations/auth.validations";
import { NextResponse } from "next/server";
import z, { ZodError } from "zod";

export async function POST(req) {
  try {
    const body = await req.json();

    const validatedData = registerSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: z.flattenError(validatedData.error),
        },
        { status: 400 },
      );
    }

    const { user } = await authService.register(validatedData.data);

    const response = NextResponse.json(
      { success: true, data: { user }, message: "OTP sent to your email." },
      { status: 201 },
    );

    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({
        success: false,
        error: {
          code: "validation error",
          message: "invalid login data",
          details: error.issues,
        },
      });
    }
    if (error instanceof AppError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        },
        { status: error.statusCode },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNALS_ERROR",
          message: "internal server error",
        },
      },
      {
        status: 500,
      },
    );
  }
}
