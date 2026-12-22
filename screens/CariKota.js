import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { hapusFavorit, muatFavorit } from '../utils/favorit';

// `navigation` otomatis diberikan oleh React Navigation ke setiap layar.
export default function CariKota({ navigation }) {
  const [kata, setKata] = useState('');
  const [hasil, setHasil] = useState([]);
  const [favorit, setFavorit] = useState([]);
  const [memuat, setMemuat] = useState(false);
  const [error, setError] = useState('');

  // Muat ulang kota favorit setiap kali layar ini aktif (termasuk saat kembali dari layar Cuaca).
  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      muatFavorit().then((daftar) => {
        if (aktif) setFavorit(daftar);
      });
      return () => {
        aktif = false;
      };
    }, [])
  );

  async function onHapusFavorit(id) {
    try {
      const daftarBaru = await hapusFavorit(id);
      setFavorit(daftarBaru);
    } catch (e) {
      Alert.alert('Gagal menghapus', 'Tidak dapat menghapus kota dari daftar favorit.');
    }
  }

  function resetPencarian() {
    setKata('');
    setHasil([]);
    setError('');
  }

  async function cari() {
    const q = kata.trim();
    if (q === '') return;

    setMemuat(true);
    setError('');
    try {
      // Template literal `...${variabel}` = f-string di Python.
      // encodeURIComponent mengamankan spasi/karakter khusus di URL.
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=id`;
      const res = await fetch(url); // mirip requests.get(url)
      if (!res.ok) throw new Error('Server bermasalah');
      const data = await res.json(); // mirip res.json() di Python

      // `??` = pakai nilai kanan jika kiri kosong (null/undefined)
      setHasil(data.results ?? []);
      if (!data.results) setError('Kota tidak ditemukan.');
    } catch (e) {
      setHasil([]);
      setError('Gagal mengambil data. Periksa koneksi internet.');
    } finally {
      setMemuat(false); // selalu dijalankan, berhasil maupun gagal
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.baris}>
        <TextInput
          style={styles.input}
          value={kata}
          onChangeText={setKata}
          placeholder="Contoh: Kuningan"
          onSubmitEditing={cari}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.tombol} onPress={cari}>
          <Text style={styles.teksTombol}>Cari</Text>
        </TouchableOpacity>
      </View>

      {memuat && <ActivityIndicator size="large" color="#1B2A41" style={{ marginTop: 24 }} />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {hasil.length > 0 ? (
        <>
          <View style={styles.headerBagian}>
            <Text style={styles.judulHasil}>Hasil pencarian</Text>
            <TouchableOpacity onPress={resetPencarian}>
              <Text style={styles.tautanReset}>Tutup</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={hasil}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const adalahFav = favorit.some((f) => String(f.id) === String(item.id));
              return (
                <TouchableOpacity
                  style={styles.item}
                  // Pindah layar sambil mengirim data kota
                  onPress={() => navigation.navigate('Cuaca', { kota: item })}
                >
                  <View style={styles.barisItem}>
                    <View style={styles.infoKota}>
                      <Text style={styles.nama}>{item.name}</Text>
                      <Text style={styles.detail}>
                        {[item.admin1, item.country].filter(Boolean).join(', ')}
                      </Text>
                    </View>
                    {adalahFav && <Text style={styles.bintang}>★</Text>}
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </>
      ) : (
        <View style={styles.bagianFavorit}>
          <Text style={styles.judulBagian}>Kota favorit</Text>
          {favorit.length === 0 ? (
            <Text style={styles.kosong}>
              Belum ada kota favorit. Cari kota lalu tekan &quot;Simpan ke Favorit&quot; di layar cuaca.
            </Text>
          ) : (
            <FlatList
              data={favorit}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <View style={styles.itemFavorit}>
                  <TouchableOpacity
                    style={styles.infoKota}
                    onPress={() => navigation.navigate('Cuaca', { kota: item })}
                  >
                    <Text style={styles.nama}>{item.name}</Text>
                    <Text style={styles.detail}>
                      {[item.admin1, item.country].filter(Boolean).join(', ')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.tombolHapus}
                    onPress={() => onHapusFavorit(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus ${item.name} dari favorit`}
                  >
                    <Text style={styles.teksHapus}>Hapus</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F5', padding: 20 },
  baris: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD2D9',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  tombol: { backgroundColor: '#1B2A41', borderRadius: 8, paddingHorizontal: 18, justifyContent: 'center' },
  teksTombol: { color: '#FFFFFF', fontWeight: '600' },
  error: { color: '#B42318', marginTop: 4, marginBottom: 12, textAlign: 'center' },
  bagianFavorit: { flex: 1, marginTop: 8 },
  headerBagian: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  judulBagian: { fontSize: 16, fontWeight: '700', color: '#1B2A41', marginBottom: 10 },
  judulHasil: { fontSize: 16, fontWeight: '700', color: '#1B2A41' },
  tautanReset: { fontSize: 14, fontWeight: '600', color: '#52606D' },
  kosong: { color: '#52606D', fontSize: 14, lineHeight: 20 },
  item: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 14, marginBottom: 8 },
  itemFavorit: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  barisItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  infoKota: { flex: 1 },
  bintang: { color: '#1B2A41', fontSize: 18, marginLeft: 8 },
  tombolHapus: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEE4E2',
  },
  teksHapus: { color: '#B42318', fontSize: 13, fontWeight: '600' },
  nama: { fontSize: 17, fontWeight: '600', color: '#1B2A41' },
  detail: { fontSize: 14, color: '#52606D', marginTop: 2 },
});
