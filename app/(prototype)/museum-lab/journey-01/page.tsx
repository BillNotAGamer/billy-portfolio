import { notFound, redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default function Entry() {
  if (process.env.BILLY_MUSEUM_LAB1 !== "1") notFound();
  redirect("/museum-lab/journey-01/en");
}
