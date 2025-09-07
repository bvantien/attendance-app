import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import {
  getEvents,
  getEventSessions,
  EventSessionType,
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

const filterUpcomingSessions = (items: EventSessionType[]) => {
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

export default function EventScheduleScreen() {
  const { token } = useAuth();
  const [dropdownItems, setDropdownItems] = useState<
    { label: string; value: string }[]
  >([]);

  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [sessions, setSessions] = useState<EventSessionType[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const data = await getEvents();
        const items = data.map((event: any) => ({
          label: event.name,
          value: event._id,
        }));
        setDropdownItems(items);
        if (items.length > 0) {
          setSelectedEventId(items[0].value);
        }
      } catch {}
      setLoading(false);
    };
    fetchEvents();
  }, [token]);

  useEffect(() => {
    if (!token || !selectedEventId) return;
    const fetchSessions = async () => {
      setLoading(true);
      try {
        const data = await getEventSessions(selectedEventId);
        setSessions(data);
      } catch {
        setSessions([]);
      }
      setLoading(false);
    };
    fetchSessions();
  }, [selectedEventId, token]);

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
          data={filterUpcomingSessions(sessions)}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => {
            const sessionDate = new Date(item.date);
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
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      color: "#2d3748",
                      fontSize: 13,
                      minWidth: 100,
                    }}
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
                    style={{
                      color: "#2d3748",
                      fontSize: 13,
                      minWidth: 100,
                    }}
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
                    {item.startTime || "-"}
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
                    style={{
                      color: "#2d3748",
                      fontSize: 13,
                      minWidth: 100,
                    }}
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
                    {item.endTime || "-"}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                  }}
                >
                  <Text
                    style={{
                      color: "#2d3748",
                      fontSize: 13,
                      minWidth: 100,
                    }}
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
                    {item.location}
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
              Không có buổi sự kiện nào.
            </Text>
          )}
        />
      )}
    </View>
  );
}
