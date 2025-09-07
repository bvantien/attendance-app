import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          title: "Trang chủ",
        }}
      />
      <Stack.Screen
        name="qr-scan"
        options={{
          title: "Quét mã QR",
        }}
      />
      <Stack.Screen
        name="class-schedule"
        options={{
          title: "Thời khóa biểu",
        }}
      />
      <Stack.Screen
        name="event-schedule"
        options={{
          title: "Lịch sự kiện",
        }}
      />
      <Stack.Screen
        name="class-history"
        options={{
          title: "Lịch sử điểm danh các môn học",
        }}
      />
      <Stack.Screen
        name="event-history"
        options={{
          title: "Lịch sử điểm danh các sự kiện",
        }}
      />
      <Stack.Screen
        name="change-password"
        options={{
          title: "Đổi mật khẩu",
        }}
      />
      <Stack.Screen
        name="sign-in"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
