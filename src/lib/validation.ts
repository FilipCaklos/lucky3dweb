import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.string().email().max(120),
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(/[A-Z]/, "Must include one uppercase letter")
    .regex(/[a-z]/, "Must include one lowercase letter")
    .regex(/[0-9]/, "Must include one number"),
});

export const modelSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1500).optional(),
  format: z.enum(["stl", "obj", "glb", "gltf"]),
  fileUrl: z
    .string()
    .trim()
    .refine((value) => value.startsWith("/uploads/") || value.startsWith("https://"), {
      message: "Invalid file URL",
    }),
});
