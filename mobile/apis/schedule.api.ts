import instance from "../utils/axiosInstance";

export interface ClassType {
  _id: string;
  name: string;
}
export interface ClassSessionType {
  _id: string;
  date: string;
  shift: string;
  startTime: string;
  endTime: string;
  room: string;
}

export interface EventType {
  _id: string;
  name: string;
}
export interface EventSessionType {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
}

export const getClasses = async (): Promise<ClassType[]> => {
  const res = await instance.get("/classes/by-student");
  return res.data.data;
};

export const getClassSessions = async (
  classId: string
): Promise<ClassSessionType[]> => {
  const res = await instance.get(`/class-sessions/${classId}`);
  return res.data.data;
};

export const getEvents = async (): Promise<EventType[]> => {
  const res = await instance.get("/events/by-student");
  return res.data.data;
};

export const getEventSessions = async (
  eventId: string
): Promise<EventSessionType[]> => {
  const res = await instance.get(`/event-sessions/${eventId}`);
  return res.data.data;
};
