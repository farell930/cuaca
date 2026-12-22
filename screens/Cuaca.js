import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { cekFavorit, toggleFavorit } from '../utils/favorit';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Kode cuaca dari API (standar WMO) diubah menjadi teks Indonesia.
function deskripsi(kode) {
  if (kode === 0) return 'Cerah';
  if (kode <= 3) return 'Berawan';
  if (kode === 45 || kode === 48) return 'Berkabut';
  if (kode >= 51 && kode <= 57) return 'Gerimis';
  if (kode >= 61 && kode <= 67) return 'Hujan';
  if (kode >= 71 && kode <= 77) return 'Salju';
  if (kode >= 80 && kode <= 82) return 'Hujan lebat';
  if (kode >= 95) return 'Badai petir';
  return 'Tidak diketahui';
}

// Ubah suhu dari Celsius ke Fahrenheit jika satuan yang dipilih adalah 'F'.
function formatSuhu(celsius, satuan) {
  const nilai = satuan === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(nilai);
}

// `route.params` berisi data yang dikirim dari layar sebelumnya.
export default function Cuaca({ route }) {
  const { kota } = route.params;

  // Tiga keadaan yang selalu ada saat mengambil data dari internet:
  const [data, setData] = useState(null);        // berhasil
  const [memuat, setMemuat] = useState(true);    // sedang memuat pertama kali
  const [menyegarkan, setMenyegarkan] = useState(false); // sedang tarik-untuk-refresh
  const [error, setError] = useState('');        // gagal
  const [satuan, setSatuan] = useState('C');     // 'C' atau 'F'
  const [adalahFavorit, setAdalahFavorit] = useState(false);
  const punyaDataRef = useRef(false);

  // Cek apakah kota ini sudah disimpan di daftar favorit.
  useEffect(() => {
    let aktif = true;
    cekFavorit(kota.id).then((status) => {
      if (aktif) setAdalahFavorit(status);
    });
    return () => {
      aktif = false;
    };
  }, [kota.id]);

  async function ubahFavorit() {
    try {
      const hasil = await toggleFavorit(kota);
      setAdalahFavorit(hasil.adalahFavorit);
    } catch (e) {
      Alert.alert('Gagal menyimpan', 'Tidak dapat memperbarui daftar kota favorit.');
    }
  }

  const ambilCuaca = useCallback(
    async (adalahRefresh = false) => {
      if (adalahRefresh) {
        setMenyegarkan(true);
      } else {
        setMemuat(true);
        setError('');
      }

      try {
        // Parameter hourly & forecast_hours=24 mengambil prakiraan 24 jam ke depan
        // mulai dari jam saat ini sesuai zona waktu kota (timezone=auto).
        const url =
          'https://api.open-meteo.com/v1/forecast' +
          `?latitude=${kota.latitude}&longitude=${kota.longitude}` +
          '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
          '&hourly=temperature_2m,weather_code' +
          '&forecast_hours=24' +
          '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
          '&timezone=auto';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Server bermasalah');
        setData(await res.json());
        punyaDataRef.current = true;
        setError('');
      } catch (e) {
        if (adalahRefresh && punyaDataRef.current) {
          Alert.alert('Gagal memperbarui', 'Periksa koneksi internet Anda lalu coba lagi.');
        } else {
          setError('Gagal mengambil data cuaca. Periksa koneksi internet.');
        }
      } finally {
        setMemuat(false);
        setMenyegarkan(false);
      }
    },
    [kota.latitude, kota.longitude]
  );

  useEffect(() => {
    punyaDataRef.current = false;
    ambilCuaca(false);
  }, [ambilCuaca]);

  if (memuat) {
    return (
      <View style={styles.tengah}>
        <ActivityIndicator size="large" color="#1B2A41" />
      </View>
    );
  }
  if (error !== '') {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.tengah}
        refreshControl={
          <RefreshControl
            refreshing={menyegarkan}
            onRefresh={() => ambilCuaca(true)}
            colors={['#1B2A41']}
            tintColor="#1B2A41"
          />
        }
      >
        <Text style={styles.error}>{error}</Text>
        <Text style={styles.petunjukRefresh}>Tarik ke bawah untuk mencoba lagi.</Text>
      </ScrollView>
    );
  }

  const { current, hourly, daily } = data;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20 }}
      refreshControl={
        <RefreshControl
          refreshing={menyegarkan}
          onRefresh={() => ambilCuaca(true)}
          colors={['#1B2A41']}
          tintColor="#1B2A41"
        />
      }
    >
      <View style={styles.kartu}>
        <View style={styles.headerKartu}>
          <Text style={styles.kota}>
            {[kota.name, kota.admin1].filter(Boolean).join(', ')}
          </Text>
          <View style={styles.toggleSatuan}>
            {['C', 'F'].map((s) => {
              const aktif = satuan === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[styles.tombolSatuan, aktif && styles.tombolSatuanAktif]}
                  onPress={() => setSatuan(s)}
                  accessibilityRole="button"
                  accessibilityLabel={`Tampilkan suhu dalam derajat ${s === 'C' ? 'Celsius' : 'Fahrenheit'}`}
                  accessibilityState={{ selected: aktif }}
                >
                  <Text style={[styles.teksSatuan, aktif && styles.teksSatuanAktif]}>
                    °{s}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <Text style={styles.suhu}>
          {formatSuhu(current.temperature_2m, satuan)}°{satuan}
        </Text>
        <Text style={styles.kondisi}>{deskripsi(current.weather_code)}</Text>
        <Text style={styles.detail}>
          Kelembapan {current.relative_humidity_2m}%  •  Angin {current.wind_speed_10m} km/jam
        </Text>
        <TouchableOpacity
          style={[styles.tombolFavorit, adalahFavorit && styles.tombolFavoritAktif]}
          onPress={ubahFavorit}
          accessibilityRole="button"
          accessibilityState={{ selected: adalahFavorit }}
        >
          <Text style={[styles.teksFavorit, adalahFavorit && styles.teksFavoritAktif]}>
            {adalahFavorit ? '★ Tersimpan di Favorit' : '☆ Simpan ke Favorit'}
          </Text>
        </TouchableOpacity>
      </View>

      {hourly?.time?.length > 0 && (
        <View style={styles.bagianJam}>
          <Text style={styles.judulBagian}>Prakiraan per jam</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.daftarJam}
          >
            {hourly.time.map((waktu, i) => (
              <View key={waktu} style={[styles.kartuJam, i === 0 && styles.kartuJamAktif]}>
                <Text style={[styles.labelJam, i === 0 && styles.teksJamAktif]}>
                  {i === 0 ? 'Skrg' : waktu.slice(11, 16)}
                </Text>
                <Text style={[styles.suhuJam, i === 0 && styles.teksJamAktif]}>
                  {formatSuhu(hourly.temperature_2m[i], satuan)}°
                </Text>
                <Text
                  style={[styles.kondisiJam, i === 0 && styles.subteksJamAktif]}
                  numberOfLines={1}
                >
                  {deskripsi(hourly.weather_code[i])}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <Text style={styles.judulBagian}>Prakiraan 7 hari</Text>
      {/* daily.time, daily.temperature_2m_max, dst. adalah array sejajar.
          Index i yang sama = hari yang sama (mirip zip() di Python). */}
      {daily.time.map((tgl, i) => (
        <View key={tgl} style={styles.baris}>
          <Text style={styles.hari}>{HARI[new Date(tgl + 'T00:00:00').getDay()]}</Text>
          <Text style={styles.kondisiHari}>{deskripsi(daily.weather_code[i])}</Text>
          <Text style={styles.rentang}>
            {formatSuhu(daily.temperature_2m_min[i], satuan)}° / {formatSuhu(daily.temperature_2m_max[i], satuan)}°
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F5' },
  tengah: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F7F5', padding: 24 },
  error: { color: '#B42318', textAlign: 'center' },
  petunjukRefresh: { color: '#52606D', fontSize: 13, marginTop: 8, textAlign: 'center' },
  kartu: { backgroundColor: '#1B2A41', borderRadius: 12, padding: 24, marginBottom: 24 },
  headerKartu: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  kota: { flex: 1, color: '#CBD2D9', fontSize: 16 },
  toggleSatuan: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 8,
    padding: 2,
  },
  tombolSatuan: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  tombolSatuanAktif: { backgroundColor: '#FFFFFF' },
  teksSatuan: { color: '#CBD2D9', fontSize: 13, fontWeight: '600' },
  teksSatuanAktif: { color: '#1B2A41' },
  suhu: { color: '#FFFFFF', fontSize: 64, fontWeight: '700', marginVertical: 4 },
  kondisi: { color: '#FFFFFF', fontSize: 20 },
  detail: { color: '#CBD2D9', fontSize: 14, marginTop: 12 },
  tombolFavorit: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  tombolFavoritAktif: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  teksFavorit: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  teksFavoritAktif: { color: '#1B2A41' },
  judulBagian: { fontSize: 18, fontWeight: '700', color: '#1B2A41', marginBottom: 12 },
  bagianJam: { marginBottom: 24 },
  daftarJam: { gap: 8 },
  kartuJam: {
    width: 92,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  kartuJamAktif: {
    backgroundColor: '#1B2A41',
  },
  labelJam: { color: '#52606D', fontSize: 13, fontWeight: '600' },
  suhuJam: { color: '#1B2A41', fontSize: 20, fontWeight: '700', marginVertical: 6 },
  kondisiJam: { color: '#52606D', fontSize: 12, textAlign: 'center' },
  teksJamAktif: { color: '#FFFFFF' },
  subteksJamAktif: { color: '#CBD2D9' },
  baris: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  hari: { width: 48, fontWeight: '600', color: '#1B2A41' },
  kondisiHari: { flex: 1, color: '#52606D' },
  rentang: { color: '#1B2A41', fontWeight: '600' },
});
