import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Ultra_400Regular } from '@expo-google-fonts/ultra';
import { Rubik_400Regular, Rubik_700Bold, Rubik_800ExtraBold, Rubik_900Black } from '@expo-google-fonts/rubik';
import { JetBrainsMono_300Light } from '@expo-google-fonts/jetbrains-mono';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { Intro } from '../componentes/Intro';
import { migrar } from '../dados/banco';
import { c } from '../tema/tema';

SplashScreen.preventAutoHideAsync();

export default function Raiz() {
  const [introAcabou, setIntroAcabou] = useState(false);
  const [fontesProntas] = useFonts({
    Ultra_400Regular,
    Rubik_400Regular,
    Rubik_700Bold,
    Rubik_800ExtraBold,
    Rubik_900Black,
    JetBrainsMono_300Light,
    PermanentMarker_400Regular,
  });

  useEffect(() => { if (fontesProntas) SplashScreen.hideAsync(); }, [fontesProntas]);
  if (!fontesProntas) return null;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <SQLiteProvider databaseName="carrinho.db" onInit={migrar}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
      </SQLiteProvider>
      {introAcabou ? null : <Intro onFim={() => setIntroAcabou(true)} />}
    </View>
  );
}
