import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import {
  submitClassAttendance,
  submitEventAttendance,
} from "../apis/attendance.api";

export default function QRScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [qrData, setQrData] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertShown, setAlertShown] = useState(false);
  const router = useRouter();

  React.useEffect(() => {
    if (permission && !permission.granted && !alertShown) {
      setAlertShown(true);
      Alert.alert(
        "Cấp quyền camera",
        "Bạn cần cấp quyền camera để quét mã QR",
        [
          {
            text: "Cấp quyền",
            onPress: () => requestPermission(),
          },
          {
            text: "Hủy bỏ",
            onPress: () => router.replace("/"),
            style: "cancel",
          },
        ]
      );
    }
    if (permission && permission.granted && alertShown) {
      setAlertShown(false);
    }
  }, [permission, router, alertShown, requestPermission]);

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text>Đang xin quyền truy cập camera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return null;
  }

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    setScanned(true);
    setQrData(data);
    setModalVisible(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().toISOString();
      let res;
      if (qrData?.startsWith("event:")) {
        res = await submitEventAttendance(
          qrData.replace(/^event:/, ""),
          timestamp
        );
        setLoading(false);
        setModalVisible(false);
        if (res.success) {
          Alert.alert("Thành công", res.message || "Điểm danh thành công!", [
            { text: "OK", onPress: () => router.replace("/event-history") },
          ]);
        } else {
          Alert.alert("Lỗi", res.message || "Điểm danh thất bại!", [
            { text: "OK", onPress: () => router.replace("/") },
          ]);
        }
        return;
      } else if (qrData?.startsWith("class:")) {
        res = await submitClassAttendance(
          qrData.replace(/^class:/, ""),
          timestamp
        );
        setLoading(false);
        setModalVisible(false);
        if (res.success) {
          Alert.alert("Thành công", res.message || "Điểm danh thành công!", [
            { text: "OK", onPress: () => router.replace("/class-history") },
          ]);
        } else {
          Alert.alert("Lỗi", res.message || "Điểm danh thất bại!", [
            { text: "OK", onPress: () => router.replace("/") },
          ]);
        }
        return;
      } else {
        res = await submitClassAttendance(qrData!, timestamp);
        setLoading(false);
        setModalVisible(false);
        if (res.success) {
          Alert.alert("Thành công", res.message || "Điểm danh thành công!", [
            { text: "OK", onPress: () => router.replace("/class-history") },
          ]);
        } else {
          Alert.alert("Lỗi", res.message || "Điểm danh thất bại!", [
            { text: "OK", onPress: () => router.replace("/") },
          ]);
        }
        return;
      }
    } catch (err: any) {
      setLoading(false);
      setModalVisible(false);
      Alert.alert(
        "Lỗi",
        err?.response?.data?.message || "Điểm danh thất bại!",
        [{ text: "OK", onPress: () => router.replace("/") }]
      );
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    setScanned(false);
    setQrData(null);
    router.replace("/");
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      />
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Xác nhận điểm danh?</Text>
            {loading ? (
              <ActivityIndicator size="large" />
            ) : (
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelBtn]}
                  onPress={handleCancel}
                >
                  <Text style={styles.buttonText}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.confirmBtn]}
                  onPress={handleConfirm}
                >
                  <Text style={styles.buttonText}>Xác nhận</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
  },
  card: {
    width: "80%",
    padding: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  button: {
    flex: 1,
    padding: 10,
    borderRadius: 5,
    marginHorizontal: 5,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#f44336",
  },
  confirmBtn: {
    backgroundColor: "#4caf50",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
