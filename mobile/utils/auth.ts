import AsyncStorage from "@react-native-async-storage/async-storage";

export const getToken = async () => {
  return await AsyncStorage.getItem("token");
};

export const getStudent = async () => {
  const data = await AsyncStorage.getItem("student");
  return data ? JSON.parse(data) : null;
};

export const signOut = async () => {
  await AsyncStorage.removeItem("token");
  await AsyncStorage.removeItem("student");
};
