import { Screen } from "../Screen";
export default function Home() {
  if (!__DEV__) return <Screen title="Welcome to Pendoya" />;
  return (
    <Screen
      title="Welcome to Pendoya"
      detail="Mobile development preview"
      action={{ href: "/preview", label: "View sample pet" }}
    />
  );
}
