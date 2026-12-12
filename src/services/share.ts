import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';

export async function shareText(message: string, title?: string): Promise<void> {
  await Share.share({ message, title });
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}
