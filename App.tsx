import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.page}>
      <Text accessibilityRole="header" style={styles.title}>Amani</Text>
      <Text style={styles.caption}>Version de développement</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFCF6', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#512E8F', fontSize: 40, fontWeight: '700' },
  caption: { color: '#342645', marginTop: 8, fontSize: 16 },
});
