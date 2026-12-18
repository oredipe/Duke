import { getSamplePet } from "@duke/domain";
import { notFound } from "next/navigation";
import Link from "next/link";
export default function Preview() {
  const pet = getSamplePet(process.env.NODE_ENV);
  if (!pet) notFound();
  return (
    <>
      <h1>{pet.name}</h1>
      <p>{pet.species} · Sample data</p>
      <Link href="/">Back to home</Link>
    </>
  );
}
