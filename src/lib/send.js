import { Linking, Platform, Share } from 'react-native';

// Opens the contact's own app with the message filled in. The rider still
// presses send there, so nothing goes out without them seeing it.
export async function sendTo(contact, message) {
  const enc = encodeURIComponent(message);
  const digits = (contact.handle || '').replace(/\D/g, '');
  if (contact.via === 'sms' && digits) {
    return Linking.openURL('sms:' + digits + (Platform.OS === 'ios' ? '&' : '?') + 'body=' + enc);
  }
  if (contact.via === 'whatsapp' && digits) {
    const intl = digits.length === 10 ? '1' + digits : digits; // US numbers without +1
    return Linking.openURL('https://wa.me/' + intl + '?text=' + enc);
  }
  // WeChat has no public link that fills in a message, so use the share sheet
  // and the rider picks WeChat there.
  return Share.share({ message });
}
