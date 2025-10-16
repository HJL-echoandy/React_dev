// About 屏幕 - 参考 AboutScreen 原型设计
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Logo URL from prototype
const LOGO_URL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFLagV1BM_v9BjbEH9vZPYGcE-iDgdyF2sjIL5qhxiQ4EC_X7AqD7WjKWkQBRS-v2dZIJS5-as7hncM93xOZ3SkhcSLPoqDqsAnbBPITQT9sbABWbaEibY10NN0Y0KfqeHXIp_w_ZXvkvt_HQ2-bedLLKI_8ML1vWMH6iNq2Ehs61NTHGx8dfBfQDaM4RhZl_9lz6XY7tGFFZLjqh_RHcE8d-Ny7I-BiWfsub3w_nWTBK0c9yVcMJ-huzeOQobcCIRGIcf5ZHXiFo';

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Hero Section with Logo */}
        <View style={styles.hero}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBadge}>
              <Image 
                source={{ uri: LOGO_URL }} 
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          </View>
          <Text style={styles.appTitle}>FormBase</Text>
          <Text style={styles.tagline}>Build, Collect & Explore</Text>
        </View>

        {/* Features Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.emoji}>✨</Text>
            <Text style={styles.cardTitle}>Features</Text>
          </View>
          <View style={styles.list}>
            <Text style={styles.listItem}>• Create forms with a variety of fields</Text>
            <Text style={styles.listItem}>• Collect records on your phone</Text>
            <Text style={styles.listItem}>• Search & filter with flexible conditions</Text>
            <Text style={styles.listItem}>• Visualize location data on a map</Text>
          </View>
        </View>

        {/* Powered By Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.emoji}>🚀</Text>
            <Text style={styles.cardTitle}>Powered By</Text>
          </View>
          <View style={styles.list}>
            <Text style={styles.listItem}>• Expo + React Native</Text>
            <Text style={styles.listItem}>• PostgREST API backend</Text>
            <Text style={styles.listItem}>• React Native Maps & Moti animations</Text>
            <Text style={styles.listItem}>• Modern mobile UI design</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            FormBase v0.5 — Made with <Text style={styles.heart}>❤️</Text> using React Native and Expo!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // background-light
  },
  scrollView: {
    flex: 1,
  },
  // Hero Section (blue background with logo)
  hero: {
    backgroundColor: '#DBEAFE', // bg-blue-100
    borderRadius: 12,
    padding: 32,
    margin: 16,
    marginTop: 24,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoBadge: {
    backgroundColor: '#2563EB', // primary color
    padding: 16,
    borderRadius: 12,
  },
  logo: {
    width: 64,
    height: 64,
  },
  appTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1F2937', // text-light
    marginTop: 8,
  },
  tagline: {
    fontSize: 14,
    color: '#6B7280', // text-secondary-light
    marginTop: 4,
  },
  // Card Sections
  card: {
    backgroundColor: '#FFFFFF', // card-light
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  emoji: {
    fontSize: 20,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  list: {
    marginTop: 8,
  },
  listItem: {
    fontSize: 15,
    color: '#6B7280', // text-secondary-light
    marginBottom: 8,
    lineHeight: 22,
  },
  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280', // text-secondary-light
    textAlign: 'center',
    lineHeight: 18,
  },
  heart: {
    color: '#EF4444', // text-red-500
  },
});

