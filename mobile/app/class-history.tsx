import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { ClassType, getClasses } from "../apis/schedule.api";
import { getClassAttendanceHistory } from "../apis/attendance.api";

interface ClassAttendanceHistoryItem {
  _id: string;
  status: "dunggio" | "tre" | "vang";
  classSession: {
    _id: string;
    date: string;
    shift: string;
    startTime?: string;
    endTime?: string;
    room?: string;
  };
}

const getAttendanceLabel = (status: ClassAttendanceHistoryItem["status"]) => {
  switch (status) {
    case "dunggio":
      return {
        label: "Đúng giờ",
        color: "#2b641e",
        bg: "#edfbd8",
        border: "#84d65a",
      };
    case "tre":
      return {
        label: "Trễ",
        color: "#755118",
        bg: "#fef7d1",
        border: "#f7c752",
      };
    case "vang":
    default:
      return {
        label: "Vắng",
        color: "#71192f",
        bg: "#fce8db",
        border: "#ef665b",
      };
  }
};

export default function ClassAttendanceHistoryScreen() {
  const [history, setHistory] = useState<ClassAttendanceHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dropdownItems, setDropdownItems] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data: ClassType[] = await getClasses();
        const items = data.map((cls: any) => ({
          label: cls.name,
          value: cls._id,
        }));
        setDropdownItems(items);
        if (items.length > 0) setSelectedClassId(items[0].value);
      } catch (error) {
        setDropdownItems([]);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await getClassAttendanceHistory(selectedClassId);
        setHistory(data || []);
      } catch (error) {
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [selectedClassId]);

  const filterPastSessions = useCallback(
    (items: ClassAttendanceHistoryItem[]) => {
      const now = new Date();
      return items.filter((item) => {
        const sessionDate = new Date(item.classSession?.date);
        return sessionDate < now;
      });
    },
    []
  );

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
          data={filterPastSessions(history)}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const sessionDate = new Date(item.classSession.date);
            const num =
              item.classSession.shift?.replace("ca", "") ||
              item.classSession.shift;
            const status = getAttendanceLabel(item.status);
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
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <View />
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={{
                        backgroundColor: "#fce8db",
                        borderRadius: 6,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderWidth: 1,
                        borderColor: "#ef665b",
                        marginRight: 8,
                      }}
                    >
                      <Text
                        style={{
                          color: "#71192f",
                          fontSize: 10,
                          fontWeight: "bold",
                        }}
                      >
                        Đã diễn ra
                      </Text>
                    </View>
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
                      style={{ color: "#2d3748", fontSize: 13, marginTop: 8 }}
                    >
                      Giờ bắt đầu:{" "}
                      <Text style={{ fontWeight: "bold" }}>
                        {item.classSession.startTime || "-"}
                      </Text>
                    </Text>
                  </View>
                  <View style={{ flex: 1.2 }}>
                    <Text style={{ color: "#2d3748", fontSize: 13 }}>
                      Phòng:{" "}
                      <Text style={{ fontWeight: "bold" }}>
                        {item.classSession.room}
                      </Text>
                    </Text>
                    <Text
                      style={{ color: "#2d3748", fontSize: 13, marginTop: 8 }}
                    >
                      Giờ kết thúc:{" "}
                      <Text style={{ fontWeight: "bold" }}>
                        {item.classSession.endTime || "-"}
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
              Không có lịch sử điểm danh môn học.
            </Text>
          )}
        />
      )}
    </View>
  );
}
