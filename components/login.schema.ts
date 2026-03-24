import { z } from "zod";

export type LoginData = {
  email: string;
  password: string;
};

export const defaultLoginValues: LoginData = {
  email: "",
  password: "",
};

export const loginSchema = z.object({
  email: z
    .string()
    .max(100, "Нэвтрэх хаяг хэт урт байна")
    .nonempty("Нэвтрэх хаяг шаардлагатай")
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Зөв имэйл хаяг оруулна уу",
    }),
  password: z
    .string()
    .min(1, "Нууц үг оруулна уу")
    .min(6, "Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой"),
});
