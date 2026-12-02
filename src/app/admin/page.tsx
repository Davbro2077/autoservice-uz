import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Админ-панель — APEX GARAGE",
  description:
    "Управление контентом сайта автосервиса, прайсом в сумах, базой знаний AI-ассистента и заявками.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
