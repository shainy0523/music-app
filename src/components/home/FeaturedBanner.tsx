
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Play } from "lucide-react-native";

export default function FeaturedBanner() {
  const router = useRouter();

  return (
    <View style={styles.banner}>
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1000",
        }}
        style={styles.image}
      />

      <LinearGradient
        colors={[
          "rgba(20,10,35,0.15)",
          "rgba(20,10,35,0.95)",
        ]}
        style={styles.overlay}
      >
        <Text style={styles.tag}>FEATURED PLAYLIST</Text>

        <Text style={styles.title}>
          Discover Your{"\n"}Sound
        </Text>

        <Text style={styles.subtitle}>
          Music that matches your mood.
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/explore")}
        >
          <Play color="#FFFFFF" size={17} fill="#FFFFFF" />
          <Text style={styles.buttonText}>Explore Now</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: 205,
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 24,
  },

  image: {
    ...(StyleSheet.absoluteFill as object),
    borderRadius: 20,
  },

  overlay: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },

  tag: {
    color: "#D8B4FE",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "900",
    marginTop: 8,
  },

  subtitle: {
    color: "#E9DDF5",
    fontSize: 12,
    marginTop: 5,
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#9333EA",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 13,
    gap: 8,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});