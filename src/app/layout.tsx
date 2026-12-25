import { globalMetaTitle } from "@utils/meta";
import type { Metadata } from "next";
import AppLayout from "@/layouts/AppLayout";

export const metadata: Metadata = {
  title: `${globalMetaTitle}`,
  description:
    "Musubi is a self-hosted peer-to-peer mesh network and centralized access control system in a single open-source platform",
};
export default AppLayout;
