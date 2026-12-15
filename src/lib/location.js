import * as Location from 'expo-location';

// Reads the rider's position once, only when they choose to attach it.
// Returns { lat, lon, accuracy } or throws 'denied' / an error.
export async function currentPosition() {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') throw new Error('denied');
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy };
}

export function mapLink({ lat, lon }) {
  const ll = lat.toFixed(5) + ',' + lon.toFixed(5);
  return 'https://maps.apple.com/?ll=' + ll + '&q=' + ll;
}
