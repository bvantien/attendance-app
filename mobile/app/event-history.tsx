import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { getEvents, EventType } from "../apis/schedule.api";
import { getEventAttendanceHistory } from "../apis/attendance.api";

interface EventAttendanceHistoryItem {
  _id: string;
  status: "dunggio" | "tre" | "vang";
  eventSession: {
    _id: string;
    date: string;
    startTime?: string;
    endTime?: string;
    location?: string;
  };
}

const getAttendanceLabel = (status: EventAttendanceHistoryItem["status"]) => {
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

export default function EventAttendanceHistoryScreen() {
  const [history, setHistory] = useState<EventAttendanceHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dropdownItems, setDropdownItems] = useState<
    { label: string; value: string }[]
  >([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data: EventType[] = await getEvents();
        const items = data.map((event: any) => ({
          label: event.name,
          value: event._id,
        }));
        setDropdownItems(items);
        if (items.length > 0) setSelectedEventId(items[0].value);
      } catch (error) {
        setDropdownItems([]);
      }
    };
    fetchEvents();
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await getEventAttendanceHistory(selectedEventId);
        setHistory(data || []);
      } catch (error) {
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [selectedEventId]);

  const filterPastSessions = useCallback(
    (items: EventAttendanceHistoryItem[]) => {
      const now = new Date();
      return items.filter((item) => {
        const sessionDate = new Date(item.eventSession?.date);
        return sessionDate < now;
      });
    },
    []
  );

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f8f9fa" }}>
      <DropDownPicker
        open={open}
        value={selectedEventId}
        items={dropdownItems}
        setOpen={setOpen}
        setValue={setSelectedEventId}
        setItems={setDropdownItems}
        placeholder="Chọn sự kiện"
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
            const sessionDate = new Date(item.eventSession.date);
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
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{ color: "#2d3748", fontSize: 13, minWidth: 100 }}
                  >
                    Ngày:
                  </Text>
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "#2d3748",
                      fontSize: 13,
                      flex: 1,
                    }}
                  >
                    {sessionDate.toLocaleDateString("vi-VN")}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{ color: "#2d3748", fontSize: 13, minWidth: 100 }}
                  >
                    Giờ bắt đầu:
                  </Text>
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "#2d3748",
                      fontSize: 13,
                      flex: 1,
                    }}
                  >
                    {item.eventSession.startTime || "-"}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{ color: "#2d3748", fontSize: 13, minWidth: 100 }}
                  >
                    Giờ kết thúc:
                  </Text>
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "#2d3748",
                      fontSize: 13,
                      flex: 1,
                    }}
                  >
                    {item.eventSession.endTime || "-"}
                  </Text>
                </View>

                <View style={{ flexDirection: "row" }}>
                  <Text
                    style={{ color: "#2d3748", fontSize: 13, minWidth: 100 }}
                  >
                    Địa điểm:
                  </Text>
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "#2d3748",
                      fontSize: 13,
                      flex: 1,
                    }}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {item.eventSession.location}
                  </Text>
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
              Không có lịch sử điểm danh sự kiện.
            </Text>
          )}
        />
      )}
    </View>
  );
}
