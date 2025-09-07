import { useEffect, useState } from "react";
import { getStudent, getToken } from "../utils/auth";

export const useAuth = () => {
  const [student, setStudent] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const t = await getToken();
      const u = await getStudent();
      setToken(t);
      setStudent(u);
      setLoading(false);
    };
    load();
  }, []);

  return { student, token, loading };
};
