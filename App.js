import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import CariKota from './screens/CariKota';
import Cuaca from './screens/Cuaca';

// Stack = tumpukan layar. Layar baru muncul di atas, tombol back membuangnya.
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator>
        <Stack.Screen name="CariKota" component={CariKota} options={{ title: 'Cari Kota' }} />
        <Stack.Screen
          name="Cuaca"
          component={Cuaca}
          // Judul header mengikuti kota yang dikirim lewat params
          options={({ route }) => ({ title: route.params.kota.name })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
