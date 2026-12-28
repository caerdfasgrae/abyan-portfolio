import type { Metadata } from "next";
import { RootSmartEntry } from "@/components/desk/root-smart-entry";

export const metadata: Metadata = {
  title: "Abyan Nandana Zachary — Interactive 3D Studio Desk & Portfolio",
  description:
    "Software & AI Systems Engineer bridging Jakarta and Saitama. Explore the flagship 3D Matcha & Rain Interactive Desk or switch to the lightweight editorial monograph.",
  alternates: {
    canonical: "/en/desk",
    languages: {
      en: "/en/desk",
      id: "/id/desk",
      ja: "/ja/desk",
    },
  },
};

export default function RootIndexPage() {
  return <RootSmartEntry />;
}
