import { redirect } from "next/navigation";

export default function RootPage() {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (!token) {
      redirect("/login");
    }
  }
  // If token exists, render the dashboard (old page.tsx content)
  // ...existing dashboard code will be here...
  return null;
}
