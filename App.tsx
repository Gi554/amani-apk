import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ThemeProvider} from './src/theme';
import {PatientEntry} from './src/navigation/PatientEntry';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <PatientEntry />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
