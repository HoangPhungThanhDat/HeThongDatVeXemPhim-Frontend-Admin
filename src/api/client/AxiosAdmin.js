// src/api/client/AxiosAdmin.js
import axios from "axios";

// ⭐ Vite dùng import.meta.env, KHÔNG phải process.env
const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost/api";

const AxiosAdmin = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // BẮT BUỘC để nhận HttpOnly refresh cookie
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// ════════════════════════════════════════════════════════
// REQUEST INTERCEPTOR — Gắn Bearer Token
// ════════════════════════════════════════════════════════
AxiosAdmin.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("access_token") || localStorage.getItem("token");
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Biến module-scope để queue request khi đang refresh ───
let isRefreshing = false;
let refreshSubscribers = [];

/**
 * Subscriber callback nhận (token, error).
 * - Thành công: token có giá trị, error = null/undefined
 * - Thất bại:   token = null, error = Error
 */
const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token, null));
  refreshSubscribers = [];
};

const onRefreshFailed = (error) => {
  refreshSubscribers.forEach((cb) => cb(null, error));
  refreshSubscribers = [];
};

const clearAuthStorage = () => {
  [
    "access_token",
    "token",
    "role",
    "fullname",
    "UserId",
    "email",
    "phone",
    "user",
  ].forEach((k) => localStorage.removeItem(k));
};

// ════════════════════════════════════════════════════════
// RESPONSE INTERCEPTOR — Auto refresh khi 401
// ════════════════════════════════════════════════════════
AxiosAdmin.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isCancel(error) || error?.isSilent) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;

    if (
      !error.response ||
      error.response.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    const url = originalRequest.url || "";

    // ⭐ Các route KHÔNG refresh khi 401
    const noRefreshRoutes = [
      "/auth/refresh",
      "/login",
      "/admin/login", // ⭐ THÊM /admin/login
      "/register",
      "/auth/logout",
      "/auth/google",
    ];

    if (noRefreshRoutes.some((r) => url.includes(r))) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Nếu đang refresh → xếp hàng chờ
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((token, err) => {
          if (err || !token) {
            return reject(err || new Error("Refresh failed"));
          }
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(AxiosAdmin(originalRequest));
        });
      });
    }

    isRefreshing = true;

    try {
      // Gọi refresh — cookie HttpOnly tự gửi kèm
      const { data } = await axios.post(
        `${BASE_URL}/auth/refresh`,
        {},
        {
          withCredentials: true,
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
        }
      );

      // ⭐ Hỗ trợ cả 2 dạng response
      const payload = data?.data ?? data;
      const newAccessToken = payload?.access_token || payload?.token;

      if (!newAccessToken) {
        throw new Error("No access_token in refresh response");
      }

      localStorage.setItem("access_token", newAccessToken);
      localStorage.setItem("token", newAccessToken);

      // Cập nhật lại user info nếu backend trả về
      const user = payload?.user ?? payload?.User;
      if (user) {
        localStorage.setItem("fullname", user.FullName || user.fullName || "");
        localStorage.setItem("UserId", user.UserId || user.userId || "");
        localStorage.setItem("email", user.Email || user.email || "");
        localStorage.setItem("role", user.RoleName || user.role || "Admin");
        localStorage.setItem("user", JSON.stringify(user));
      }

      // Đặt default header cho các request tiếp theo
      AxiosAdmin.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;

      onRefreshed(newAccessToken);

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return AxiosAdmin(originalRequest);
    } catch (refreshError) {
      console.error("❌ Refresh token failed:", refreshError);

      onRefreshFailed(refreshError);
      clearAuthStorage();

      // Chỉ redirect nếu chưa ở trang login (tránh loop)
      if (!window.location.pathname.includes("/auth/sign-in")) {
        window.location.href = "/auth/sign-in";
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default AxiosAdmin;