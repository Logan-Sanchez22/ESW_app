import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ModalScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Patch Notes (V0.01):</ThemedText>
      <ThemedText> </ThemedText>
      <ThemedText>In this version we migrated from the web based project (Next js) to App based (React) </ThemedText>
      <ThemedText> </ThemedText>
      <ThemedText>We have also made the first app interactable app demo for IOS, brining us one step closer to MVP </ThemedText>
      <ThemedText> </ThemedText>
      <ThemedText> |   | </ThemedText>
      <ThemedText>_____ </ThemedText>
      <ThemedText> </ThemedText>
      <ThemedText style={{fontSize: 10}}> *I tried to do a happy face and failed misreabily so medorcore face it is* </ThemedText>
      <Link href="/" dismissTo style={styles.link}>
        <ThemedText type="link">Return to Demo</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
