import { Redirect } from "expo-router";
import { Screen } from "../Screen";
export default function Home() {
  if (process.env.EXPO_PUBLIC_MOBILE_DEMO === "1")
    return <Redirect href="/consumer?preview=home" />;
  if (!__DEV__) return <Screen title="Welcome to Pendoya" />;
  return (
    <Screen
      title="Welcome to Pendoya"
      detail="Mobile development preview"
      action={{ href: "/preview", label: "View sample pet" }}
    />
  );
}
