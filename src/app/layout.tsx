import { globalMetaTitle } from "@utils/meta";
import type { Metadata } from "next";
import AppLayout from "@/layouts/AppLayout";

export const metadata: Metadata = {
  title: `ムスビ ${globalMetaTitle} — Sovereign WireGuard® Mesh Network`,
  description:
    "ムスビ Musubi binds every rig, cloud box, and AI agent into one encrypted WireGuard® P2P mesh—zero open ports, post-quantum Rosenpass ready, self-hosted on Futago.",
};
export default AppLayout;
