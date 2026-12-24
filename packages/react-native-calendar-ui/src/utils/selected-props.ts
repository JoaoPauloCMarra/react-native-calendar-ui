import { Platform } from "react-native";

/** Screen readers announce a selected button from `aria-pressed` on web and `aria-selected` on native. */
export function selectedProps(selected: boolean): {
  "aria-selected"?: boolean;
} {
  const name = Platform.OS === "web" ? "aria-pressed" : "aria-selected";
  return { [name]: selected };
}
