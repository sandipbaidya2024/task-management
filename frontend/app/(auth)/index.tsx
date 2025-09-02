import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

const WelcomeScreen = () => {
  const router = useRouter();

  return (
    <LinearGradient
      colors={["#E0EAFC", "#CFDEF3"]} // সুন্দর gradient
      style={styles.container}
    >
      {/* Title */}
      <Text style={styles.title}>Welcome</Text>
      <Text style={styles.subtitle}>🚀 To your task management app</Text>

      {/* Illustration */}
      <Image
        source={require("../../assets/images/task.png")}
        style={styles.image}
        resizeMode="contain"
      />

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.loginButton]}
          onPress={() => router.push("/(auth)/Login")}
        >
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.registerButton]}
          onPress={() => router.push("/(auth)/Register")}
        >
          <Text style={styles.registerText}>Register</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
  fontSize: 34,
  fontFamily: "Poppins_700Bold", // bold font
  color: "#1E3A8A",
  marginBottom: 6,
  textAlign: "center",
},
subtitle: {
  fontSize: 16,
  fontFamily: "Poppins_400Regular", // regular font
  color: "#374151",
  marginBottom: 20,
  textAlign: "center",
},
  image: {
    width: "90%",
    height: undefined,
    aspectRatio: 1,
    marginBottom: 40,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 15,
  },
  button: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 5,

    // shadow effect (iOS + Android)
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 6,
  },
  loginButton: {
    backgroundColor: "#2563EB",
  },
  registerButton: {
    backgroundColor: "#F3F4F6",
  },
loginText: {
  fontSize: 16,
  fontFamily: "Poppins_600SemiBold",
  color: "#fff",
},
registerText: {
  fontSize: 16,
  fontFamily: "Poppins_600SemiBold",
  color: "#2563EB",
}
});
