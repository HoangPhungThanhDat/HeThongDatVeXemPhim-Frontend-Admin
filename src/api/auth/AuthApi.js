import AxiosAdmin from "api/client/AxiosAdmin";

const AuthApi = {
  // ============================================
  // AUTHENTICATION METHODS
  // ============================================

  // ⭐ Admin login — chỉ RoleId = 1 mới login được
  Login: (credentials) => AxiosAdmin.post("/admin/login", credentials),

  Logout: () => AxiosAdmin.post("/logout"),
  LogoutAll: () => AxiosAdmin.post("/auth/logout-all"),
  Refresh: () => AxiosAdmin.post("/auth/refresh"),
  Register: (userData) => AxiosAdmin.post("/register", userData),
  Me: () => AxiosAdmin.get("/auth/me"),

  // ============================================
  // GOOGLE OAUTH METHODS
  // ============================================

  googleLogin: () => {
    // ⭐ Thêm ?app=admin để backend redirect về admin sau khi login
    window.location.href =
      "http://localhost/api/auth/google?app=admin";
  },

  verifyGoogleToken: (token) => {
    console.log(
      "🔍 Verifying Google token:",
      token ? token.substring(0, 30) + "..." : "No token"
    );
    return AxiosAdmin.get(
      `/auth/google/check?token=${encodeURIComponent(token)}`
    );
  },

  getGoogleAuthUrl: () => {
    // ⭐ Thêm ?app=admin
    return "http://localhost/api/auth/google?app=admin";
  },

  handleGoogleCallback: (token) => AuthApi.verifyGoogleToken(token),

  // ============================================
  // USER PROFILE METHODS
  // ============================================

  getProfile: () => AxiosAdmin.get("/profile"),
  updateProfile: (userData) => AxiosAdmin.put("/profile", userData),
  changePassword: (passwordData) =>
    AxiosAdmin.put("/change-password", passwordData),
};

export default AuthApi;