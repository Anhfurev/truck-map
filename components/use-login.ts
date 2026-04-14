import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  loginSchema,
  defaultLoginValues,
  type LoginData,
} from "./login.schema";

function extractAccessToken(payload: any): string | null {
  return (
    payload?.accessToken ||
    payload?.access ||
    payload?.data?.access_token ||
    null
  );
}

export const useLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Login form
  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: defaultLoginValues,
  });

  // Login function
  const onLogin = async (data: LoginData): Promise<void> => {
    setIsLoggingIn(true);
    const loadingToastId = toast.loading("Нэвтэрч байна...");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: data.email, password: data.password }),
      });
      const result = await res.json();
      const token = extractAccessToken(result);
      if (token) {
        localStorage.setItem("token", token);
        toast.success("Амжилттай нэвтэрлээ", { id: loadingToastId });
        // Optionally redirect here
      } else {
        toast.error("Нэвтрэх нэр эсвэл нууц үг буруу байна", {
          id: loadingToastId,
        });
      }
    } catch (error) {
      toast.error("Нэвтрэх үед алдаа гарлаа", { id: loadingToastId });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return {
    showPassword,
    isLoggingIn,
    loginForm,
    setShowPassword,
    onLogin,
  };
};
