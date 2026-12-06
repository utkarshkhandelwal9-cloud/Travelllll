import type { Metadata } from "next";
import { RoleChooser } from "@/components/auth/RoleChooser";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return <RoleChooser mode="signup" />;
}
