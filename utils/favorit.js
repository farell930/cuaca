import AsyncStorage from '@react-native-async-storage/async-storage';

// Kunci unik untuk menyimpan daftar kota favorit di memori HP.
const KUNCI_FAVORIT = '@cuaca_favorit';

// Ambil daftar kota favorit dari AsyncStorage.
// AsyncStorage hanya bisa menyimpan teks, jadi JSON.parse mengubah teks kembali ke array.
export async function muatFavorit() {
  try {
    const teks = await AsyncStorage.getItem(KUNCI_FAVORIT);
    if (!teks) return [];
    const hasil = JSON.parse(teks);
    return Array.isArray(hasil) ? hasil : [];
  } catch (e) {
    return [];
  }
}

// Simpan array kota favorit ke AsyncStorage sebagai teks JSON.
export async function simpanFavorit(daftar) {
  await AsyncStorage.setItem(KUNCI_FAVORIT, JSON.stringify(daftar));
}

// Cek apakah sebuah kota sudah ada di daftar favorit berdasarkan id-nya.
export async function cekFavorit(id) {
  const daftar = await muatFavorit();
  return daftar.some((item) => String(item.id) === String(id));
}

// Tambah kota ke favorit jika belum ada, atau hapus jika sudah ada.
export async function toggleFavorit(kota) {
  const daftar = await muatFavorit();
  const sudahAda = daftar.some((item) => String(item.id) === String(kota.id));

  let daftarBaru;
  if (sudahAda) {
    daftarBaru = daftar.filter((item) => String(item.id) !== String(kota.id));
  } else {
    // Simpan properti yang dibutuhkan layar Cuaca saja agar data tetap rapi.
    const kotaRingkas = {
      id: kota.id,
      name: kota.name,
      admin1: kota.admin1 ?? '',
      country: kota.country ?? '',
      latitude: kota.latitude,
      longitude: kota.longitude,
    };
    daftarBaru = [kotaRingkas, ...daftar];
  }

  await simpanFavorit(daftarBaru);
  return { daftar: daftarBaru, adalahFavorit: !sudahAda };
}

// Hapus satu kota dari daftar favorit berdasarkan id-nya.
export async function hapusFavorit(id) {
  const daftar = await muatFavorit();
  const daftarBaru = daftar.filter((item) => String(item.id) !== String(id));
  await simpanFavorit(daftarBaru);
  return daftarBaru;
}
