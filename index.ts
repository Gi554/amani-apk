import { registerRootComponent } from 'expo';
import App from './App';
import { Paths } from 'expo-file-system';
import { cleanStartupCache } from './src/services/startupCache';

cleanStartupCache(() => Paths.cache);
registerRootComponent(App);
