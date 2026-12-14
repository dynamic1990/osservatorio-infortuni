import { permanentRedirect } from "next/navigation";

// Percorso storico: ora vive in /temi/comparti.
export const dynamic = "force-static";

export default function CompartiRedirect() {
  permanentRedirect("/temi/comparti");
}
