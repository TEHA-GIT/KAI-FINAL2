import { MyControlSettings, type MyControlSettingsProps } from "@/kai/components/settings/MyControlSettings";

export type SettingsProps = MyControlSettingsProps;

export function Settings(props: SettingsProps) {
  return <MyControlSettings {...props} />;
}
