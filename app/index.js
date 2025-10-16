// Home/Welcome Screen - Strictly following prototype design
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// FormBase Logo URL (from prototype)
const LOGO_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3HPZyV0g0CKwV8zef8ryBzskTI_w7oGFAeBk-0JL3pmM8_KY4Di-_akVwcCraBWtEXSOymX-SgFb7hzhJAfY5ZU_ZDBGyuGoslhWd8jXdvEkU7Q7_QDOaPr4O4sXnKl2smACdnRjS0YP5upem5K3h6JfNDOaZkdl7HKfo__Y778kwMOFBkO2NFlNynnVC3Mda3Br1h5LVnG6SEEb4z0BoBseqxuszJQuHPEOJ0SpA-xIYf7rQnpzJMEioVuVNlxvNApMJ1VoDqpc';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Welcome Title */}
        <Text style={styles.title}>Welcome to FormBase!</Text>
        
        {/* Logo Container */}
        <View style={styles.logoWrapper}>
          <View style={styles.logoBox}>
            <Image 
              source={{ uri: LOGO_URL }} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Start Building Forms Button */}
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed
          ]}
          onPress={() => router.push('/forms')}
        >
          <MaterialIcons name="description" size={24} color="#fff" />
          <Text style={styles.buttonText}>Start Building Forms</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', // background-light
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16, // px-4
    textAlign: 'center',
  },
  // Welcome Title (text-3xl font-bold)
  title: {
    fontSize: 30, // text-3xl
    fontWeight: 'bold',
    color: '#1F2937', // text-light
    marginBottom: 32, // mb-8
    textAlign: 'center',
  },
  // Logo Wrapper (max-w-sm)
  logoWrapper: {
    width: '100%',
    maxWidth: 384, // max-w-sm (24rem = 384px)
    marginBottom: 32, // mb-8
  },
  // Logo Box (bg-blue-500 rounded-lg p-8)
  logoBox: {
    backgroundColor: '#3B82F6', // bg-blue-500
    borderRadius: 12, // rounded-lg
    padding: 32, // p-8
  },
  logoImage: {
    width: '100%',
    height: 200, // approximate aspect ratio
    resizeMode: 'contain',
  },
  // Button (w-full rounded-lg shadow-lg)
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB', // primary
    paddingVertical: 12, // py-3
    paddingHorizontal: 16, // px-4
    borderRadius: 12, // rounded-lg
    width: '100%',
    maxWidth: 384, // max-w-sm
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonPressed: {
    backgroundColor: '#1D4ED8', // hover:bg-blue-700
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8, // space-x-2
  },
});

