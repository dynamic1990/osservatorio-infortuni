import { permanentRedirect } from "next/navigation";

// Percorso storico citato in alcuni link esterni: ora vive in /temi/territori.
export const dynamic = "force-static";

export default function TerritoriRedirect() {
  permanentRedirect("/temi/territori");
}
