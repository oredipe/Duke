import { Redirect } from "expo-router";

export default function Consumer() {
  if (__DEV__ || process.env.EXPO_PUBLIC_PENDOYA_STAGE === "1") {
    // Metro strips this branch before resolving production dependencies.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Preview = require("../consumer/Preview").default;
    return <Preview />;
  }
  return <Redirect href="/" />;
}
