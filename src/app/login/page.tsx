import type { Metadata } from "next";
import { RoleChooser } from "@/components/auth/RoleChooser";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return <RoleChooser mode="login" />;
}
