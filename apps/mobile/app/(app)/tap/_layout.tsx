import { Stack } from 'expo-router';
import { NamoraTerminalProvider } from '@/src/components/NamoraTerminalProvider';

export default function TapLayout() {
  return (
    <NamoraTerminalProvider>
      <Stack screenOptions={{ headerShown: true, title: 'Tap to Pay' }} />
    </NamoraTerminalProvider>
  );
}
