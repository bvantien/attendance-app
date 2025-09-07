import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  Platform,
} from "react-native";
import { signOut, getStudent } from "../utils/auth";

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<any>(null);

  useEffect(() => {
    const checkSignIn = async () => {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        router.replace("/sign-in");
      } else {
        const user = await getStudent();
        setStudent(user);
        setLoading(false);
      }
    };
    checkSignIn();
  }, [router]);

  const handleSignOut = async () => {
    await signOut();
    Alert.alert("Đăng xuất thành công");
    router.replace("/sign-in");
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>
          Xin chào sinh viên{" "}
          {student && student.fullName ? `${student.fullName}` : ""} 👋
        </Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/qr-scan")}
        >
          <Text style={styles.cardTitle}>📸 Quét QR điểm danh</Text>
          <Text>Chạm để mở camera và quét mã QR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/class-schedule")}
        >
          <Text style={styles.cardTitle}>📅 Thời khóa biểu</Text>
          <Text>Chạm để xem các môn học tham gia</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/event-schedule")}
        >
          <Text style={styles.cardTitle}>📅 Lịch sự kiện</Text>
          <Text>Chạm để xem các sự kiện tham gia</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/class-history")}
        >
          <Text style={styles.cardTitle}>📝 Lịch sử điểm danh các môn học</Text>
          <Text>Chạm để xem các buổi học đã điểm danh</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/event-history")}
        >
          <Text style={styles.cardTitle}>📝 Lịch sử điểm danh các sự kiện</Text>
          <Text>Chạm để xem các buổi sự kiện đã điểm danh</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/change-password")}
        >
          <Text style={styles.cardTitle}>🔒 Đổi mật khẩu</Text>
          <Text>Chạm để thay đổi mật khẩu đăng nhập</Text>
        </TouchableOpacity>
      </ScrollView>
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
    paddingTop: Platform.OS === "android" ? 36 : 0,
  },
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    marginBottom: 24,
    fontWeight: "bold",
    marginTop: 8,
    textAlign: "center",
  },
  card: {
    padding: 20,
    marginBottom: 20,
    backgroundColor: "#f1f1f1",
    borderRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  signOutBtn: {
    backgroundColor: "#212121",
    paddingVertical: 14,
    borderRadius: 4,
    alignItems: "center",
    marginHorizontal: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  signOutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
