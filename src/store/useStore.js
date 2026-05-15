import { create } from "zustand";

const blankProfile = {
  name: "",
  role: "",
  email: "",
  phone: "",
  avatarUrl: "",
  companyName: "",
  companyEmail: "",
  companyPhone: "",
  companyAddress: "",
  gstin: "",
  tenantId: "",
  username: "",
};

const readStoredUser = () => {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : {};
  } catch (error) {
    return {};
  }
};

const buildProfile = (user = {}) => ({
  ...blankProfile,
  name: user.name || user.username || "",
  role: user.role || "",
  email: user.email || user.companyEmail || "",
  phone: user.phone || user.companyPhone || "",
  avatarUrl: user.avatarUrl || "",
  companyName: user.companyName || user.name || "",
  companyEmail: user.companyEmail || user.email || "",
  companyPhone: user.companyPhone || user.phone || "",
  companyAddress: user.companyAddress || "",
  gstin: user.gstin || "",
  tenantId: user.tenantId || "",
  username: user.username || "",
});

const persistProfile = (profile) => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const currentUser = readStoredUser();
    localStorage.setItem(
      "user",
      JSON.stringify({
        ...currentUser,
        ...profile,
      })
    );
  } catch (error) {
    // Ignore storage write failures.
  }
};

const initialProfile = buildProfile(readStoredUser());

const useStore = create((set) => ({
  sidebarCollapsed: false,
  sidebarOpen: true,
  darkMode: false,
  profile: initialProfile,
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleCollapse: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
  setProfileFromUser: (user) => set({ profile: buildProfile(user) }),
  resetProfile: () => set({ profile: { ...blankProfile } }),
  updateProfile: (updates) =>
    set((state) => {
      const profile = { ...state.profile, ...updates };
      persistProfile(profile);
      return { profile };
    }),
}));

export default useStore;
