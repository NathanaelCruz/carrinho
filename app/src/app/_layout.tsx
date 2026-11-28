import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Ultra_400Regular } from '@expo-google-fonts/ultra';
import { Rubik_400Regular, Rubik_700Bold, Rubik_800ExtraBold, Rubik_900Black } from '@expo-google-fonts/rubik';
import { JetBrainsMono_300Light } from '@expo-google-fonts/jetbrains-mono';
import { migrar } from '../dados/banco';
import { c } from '../tema/tema';

export default function Raiz() {
  const [fontesProntas] = useFonts({
    Ultra_400Regular,
    Rubik_400Regular,
    Rubik_700Bold,
    Rubik_800ExtraBold,
    Rubik_900Black,
    JetBrainsMono_300Light,
  });
  if (!fontesProntas) return null;

  return (
    <SQLiteProvider databaseName="compras.db" onInit={migrar}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
    </SQLiteProvider>
  );
}
