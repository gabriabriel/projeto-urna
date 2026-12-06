import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.projetourna.frontend',
  appName: 'Projeto Urna',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Permite chamadas HTTP para a API local (Spring Boot) durante apresentação/apresentação.
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0b1020',
    },
    Keyboard: {
      resize: 'body',
    },
  },
};

export default config;
