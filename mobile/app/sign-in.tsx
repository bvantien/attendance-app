import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { signInStudent } from "../apis/auth.api";

export default function SignInScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignIn = async () => {
    try {
      const res = await signInStudent(username, password);

      if (res.success) {
        await AsyncStorage.setItem("token", res.token);
        await AsyncStorage.setItem("student", JSON.stringify(res.user));
        router.replace("/");
      } else {
        Alert.alert("Lỗi", res.message);
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể kết nối đến máy chủ");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>Đăng nhập</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tên đăng nhập</Text>
          <TextInput
            placeholder="MSSV hoặc email"
            placeholderTextColor="#888"
            value={username}
            onChangeText={setUsername}
            style={[styles.input]}
            autoCapitalize="none"
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mật khẩu</Text>
          <TextInput
            placeholder="Mật khẩu"
            placeholderTextColor="#888"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={[styles.input]}
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSignIn}>
          <Text style={styles.buttonText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
  },
  form: {
    width: 350,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  title: {
    fontSize: 22,
    marginBottom: 10,
    fontWeight: "bold",
    alignSelf: "center",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    marginBottom: 10,
  },
  label: {
    marginBottom: 5,
    fontSize: 15,
  },
  input: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#ccc",
    fontSize: 16,
    color: "#222",
  },
  button: {
    backgroundColor: "#212121",
    paddingVertical: 12,
    borderRadius: 4,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
