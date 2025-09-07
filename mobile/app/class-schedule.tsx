import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import {
  getClasses,
  getClassSessions,
  ClassSessionType,
} from "../apis/schedule.api";
import { useAuth } from "../hooks/useAuth";

const getSessionStatus = (
  sessionDate: Date,
  endTime: string | undefined
): { label: string; bg: string; border: string; color: string } => {
  const now = new Date();
  if (sessionDate.toDateString() === now.toDateString() && endTime) {
    const [endHour, endMinute] = endTime.split(":").map(Number);
    const sessionEnd = new Date(sessionDate);
    sessionEnd.setHours(endHour, endMinute, 0, 0);
    if (sessionEnd >= now) {
      return {
        label: "Sắp diễn ra",
        bg: "#fef7d1",
        border: "#f7c752",
        color: "#755118",
      };
    }
  }
  return {
    label: "Chưa diễn ra",
    bg: "#edfbd8",
    border: "#84d65a",
    color: "#2b641e",
  };
};

const filterUpcomingSessions = (items: ClassSessionType[]) => {
  const now = new Date();
  return items.filter((item) => {
    const sessionDate = new Date(item.date);
    if (sessionDate.toDateString() === now.toDateString() && item.endTime) {
      const [endHour, endMinute] = item.endTime.split(":").map(Number);
      const sessionEnd = new Date(sessionDate);
      sessionEnd.setHours(endHour, endMinute, 0, 0);
      return sessionEnd >= now;
    }
    return sessionDate > now;
  });
};

export default function ClassScheduleScreen() {
  const { token } = useAuth();
  const [dropdownItems, setDropdownItems] = useState<
    { label: string; value: string }[]
  >([]);

  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [sessions, setSessions] = useState<ClassSessionType[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetchClasses = async () => {
      setLoading(true);
      try {
        const data = await getClasses();
        const items = data.map((cls: any) => ({
          label: cls.name,
          value: cls._id,
        }));
        setDropdownItems(items);
        if (items.length > 0) {
          setSelectedClassId(items[0].value);
        }
      } catch {}
      setLoading(false);
    };
    fetchClasses();
  }, [token]);

  useEffect(() => {
    if (!token || !selectedClassId) return;
    const fetchSessions = async () => {
      setLoading(true);
      try {
        const data = await getClassSessions(selectedClassId);
        setSessions(data);
      } catch {
        setSessions([]);
      }
      setLoading(false);
    };
    fetchSessions();
  }, [selectedClassId, token]);

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f8f9fa" }}>
      <DropDownPicker
        open={open}
        value={selectedClassId}
        items={dropdownItems}
        setOpen={setOpen}
        setValue={setSelectedClassId}
        setItems={setDropdownItems}
        placeholder="Chọn lớp học phần"
        style={{
          backgroundColor: "#fff",
          borderColor: "#e2e8f0",
          borderRadius: 12,
          marginBottom: 18,
          minHeight: 48,
        }}
        textStyle={{ color: "#2d3748", fontSize: 15, textAlign: "left" }}
        dropDownContainerStyle={{ borderRadius: 12, borderColor: "#e2e8f0" }}
        disabled={loading || dropdownItems.length === 0}
        zIndex={1000}
      />
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#3182ce"
          style={{ marginTop: 30 }}
        />
      ) : (
        <FlatList
          data={filterUpcomingSessions(sessions)}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const sessionDate = new Date(item.date);
            let num = "";
            switch (item.shift) {
              case "ca1":
                num = "1";
                break;
              case "ca2":
                num = "2";
                break;
              case "ca3":
                num = "3";
                break;
              case "ca4":
                num = "4";
                break;
              default:
                num = item.shift;
            }
            const status = getSessionStatus(sessionDate, item.endTime);
            return (
              <View
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 10,
                  marginBottom: 10,
                  padding: 10,
                  borderWidth: 1,
                  borderColor: "#e2e8f0",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "flex-end",
                    marginBottom: 8,
                  }}
                >
                  <View
                    style={{
                      backgroundColor: status.bg,
                      borderRadius: 6,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderWidth: 1,
                      borderColor: status.border,
                    }}
                  >
                    <Text
                      style={{
                        color: status.color,
                        fontSize: 10,
                        fontWeight: "bold",
                      }}
                    >
                      {status.label}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    width: "100%",
                  }}
                >
                  <View style={{ flex: 1.2 }}>
                    <Text style={{ color: "#2d3748", fontSize: 13 }}>
                      Ngày:{" "}
                      <Text style={{ fontWeight: "bold" }}>
                        {sessionDate.toLocaleDateString("vi-VN")}
                      </Text>
                    </Text>
                    <Text
                      style={{
                        color: "#2d3748",
                        fontSize: 13,
                        marginTop: 8,
                      }}
                    >
                      Giờ bắt đầu:{" "}
                      <Text style={{ fontWeight: "bold" }}>
                        {item.startTime || "-"}
                      </Text>
                    </Text>
                  </View>
                  <View style={{ flex: 1.2 }}>
                    <Text style={{ color: "#2d3748", fontSize: 13 }}>
                      Phòng:{" "}
                      <Text style={{ fontWeight: "bold" }}>{item.room}</Text>
                    </Text>
                    <Text
                      style={{
                        color: "#2d3748",
                        fontSize: 13,
                        marginTop: 8,
                      }}
                    >
                      Giờ kết thúc:{" "}
                      <Text style={{ fontWeight: "bold" }}>
                        {item.endTime || "-"}
                      </Text>
                    </Text>
                  </View>
                  <View style={{ flex: 0.6 }}>
                    <Text style={{ color: "#2d3748", fontSize: 13 }}>
                      Ca: <Text style={{ fontWeight: "bold" }}>{num}</Text>
                    </Text>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={() => (
            <Text
              style={{
                textAlign: "center",
                marginTop: 30,
                color: "#a0aec0",
                fontSize: 16,
              }}
            >
              Không có buổi học nào.
            </Text>
          )}
        />
      )}
    </View>
  );
}
