import { Redirect } from "expo-router";
import { getSamplePet } from "@duke/domain";
import { Screen } from "../Screen";
export default function Preview() {
  const pet = getSamplePet(__DEV__ ? "development" : "production");
  if (!pet) return <Redirect href="/" />;
  return (
    <Screen
      title={pet.name}
      detail={pet.species + " · Sample data"}
      action={{ href: "/", label: "Back to home" }}
    />
  );
}
