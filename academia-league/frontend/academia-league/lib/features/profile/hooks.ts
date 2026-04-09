"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { normalizeCourseList } from "@/lib/features/courses/utils";
import {
  getProfileUser,
  removeProfileAvatar,
  saveNotificationPreferences,
  savePrivacyPreferences,
  uploadProfileAvatar,
  saveProfileCourses,
  saveProfileDetails,
} from "@/lib/features/profile/api";
import { DEFAULT_NOTIFICATION_SETTINGS, DEFAULT_PRIVACY_SETTINGS, DEFAULT_PROFILE_FORM, PROFILE_ROUTES, PROFILE_TABS } from "@/lib/features/profile/constants";
import type { NotificationSettings, PrivacySettings, ProfileFormData, ProfileTabId, ProfileUser } from "@/lib/features/profile/types";

function isProfileTab(value: string | null): value is ProfileTabId {
  return PROFILE_TABS.some((tab) => tab.id === value);
}

function areArraysEqual(left: string[], right: string[]) {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

function areNotificationSettingsEqual(
  left: NotificationSettings,
  right: NotificationSettings,
) {
  return (
    left.scoreUpdates === right.scoreUpdates &&
    left.leaderboardChanges === right.leaderboardChanges &&
    left.draftReminders === right.draftReminders &&
    left.leagueInvitations === right.leagueInvitations &&
    left.weeklySummary === right.weeklySummary
  );
}

function arePrivacySettingsEqual(left: PrivacySettings, right: PrivacySettings) {
  return (
    left.showProfilePublicly === right.showProfilePublicly &&
    left.showGpaOnProfile === right.showGpaOnProfile &&
    left.allowLeagueInvitations === right.allowLeagueInvitations
  );
}

function areProfileFormsEqual(formData: ProfileFormData, user: ProfileUser) {
  return (
    formData.displayName === user.displayName &&
    formData.username === user.username &&
    formData.email === user.email &&
    formData.major === user.major &&
    formData.university === user.university &&
    formData.year === user.year &&
    formData.bio === user.bio
  );
}

export function useProfileSettings() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>(DEFAULT_PROFILE_FORM);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>(DEFAULT_PRIVACY_SETTINGS);
  const [courses, setCourses] = useState<string[]>([""]);
  const [coursesErrorMessage, setCoursesErrorMessage] = useState("");
  const [isAvatarSubmitting, setIsAvatarSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void getProfileUser().then((profileUser) => {
      if (!isMounted) {
        return;
      }

      setUser(profileUser);
      setFormData({
        displayName: profileUser.displayName,
        username: profileUser.username,
        email: profileUser.email,
        major: profileUser.major,
        university: profileUser.university,
        year: profileUser.year,
        bio: profileUser.bio,
      });
      setNotificationSettings(profileUser.settings.notifications);
      setPrivacySettings({
        showProfilePublicly: profileUser.settings.showProfilePublicly,
        showGpaOnProfile: profileUser.settings.showGpaOnProfile,
        allowLeagueInvitations: profileUser.settings.allowLeagueInvitations,
      });
      setCourses(profileUser.courses.length > 0 ? profileUser.courses : [""]);
      setCoursesErrorMessage("");
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const currentTab: ProfileTabId = useMemo(() => {
    const tab = searchParams.get("tab");
    if (tab === "notifications") {
      return "privacy";
    }
    return isProfileTab(tab) ? tab : "personal";
  }, [searchParams]);

  const hasUnsavedChanges = useMemo(() => {
    if (!user) {
      return false;
    }

    const normalizedCourses = normalizeCourseList(courses);
    const normalizedUserCourses = normalizeCourseList(user.courses);

    return (
      !areProfileFormsEqual(formData, user) ||
      !areNotificationSettingsEqual(notificationSettings, user.settings.notifications) ||
      !arePrivacySettingsEqual(privacySettings, {
        showProfilePublicly: user.settings.showProfilePublicly,
        showGpaOnProfile: user.settings.showGpaOnProfile,
        allowLeagueInvitations: user.settings.allowLeagueInvitations,
      }) ||
      !areArraysEqual(normalizedCourses, normalizedUserCourses)
    );
  }, [courses, formData, notificationSettings, privacySettings, user]);

  const setTab = (tabId: ProfileTabId) => {
    router.push(`${PROFILE_ROUTES.settings}?tab=${tabId}`);
  };

  const handleSaveProfile = async () => {
    try {
      const savedForm = await saveProfileDetails(formData);
      setFormData(savedForm);
      setUser((currentUser) => (currentUser ? { ...currentUser, ...savedForm } : currentUser));
      toast.success("Profile details saved.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save your profile details.",
      );
    }
  };

  const handleSaveNotifications = async () => {
    const savedSettings = await saveNotificationPreferences(notificationSettings);
    setNotificationSettings(savedSettings);
    setUser((currentUser) =>
      currentUser
        ? {
            ...currentUser,
            settings: {
              ...currentUser.settings,
              notifications: savedSettings,
            },
          }
        : currentUser,
    );
  };

  const handleSavePrivacy = async () => {
    const savedSettings = await savePrivacyPreferences(privacySettings);
    setPrivacySettings(savedSettings);
    setUser((currentUser) =>
      currentUser
        ? {
            ...currentUser,
            settings: {
              ...currentUser.settings,
              ...savedSettings,
            },
          }
        : currentUser,
    );
  };

  const handleSavePrivacyTab = async () => {
    try {
      await handleSavePrivacy();
      await handleSaveNotifications();
      toast.success("Privacy settings saved.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save your privacy settings.",
      );
    }
  };

  const handleSaveCourses = async () => {
    const normalizedCourses = normalizeCourseList(courses);

    if (normalizedCourses.length === 0) {
      setCoursesErrorMessage("Add at least one course before saving.");
      return;
    }

    try {
      const savedCourses = await saveProfileCourses(normalizedCourses);
      setCourses(savedCourses.length > 0 ? savedCourses : [""]);
      setCoursesErrorMessage("");
      setUser((currentUser) =>
        currentUser
          ? {
              ...currentUser,
              courses: savedCourses,
            }
          : currentUser,
      );
      toast.success("Courses saved.");
    } catch (error) {
      setCoursesErrorMessage(
        error instanceof Error ? error.message : "Could not save your courses.",
      );
      toast.error(
        error instanceof Error ? error.message : "Could not save your courses.",
      );
    }
  };

  const handleUploadAvatar = async (file: File) => {
    setIsAvatarSubmitting(true);

    try {
      const profileUser = await uploadProfileAvatar(file);
      setUser(profileUser);
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload your profile photo.",
      );
    } finally {
      setIsAvatarSubmitting(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setIsAvatarSubmitting(true);

    try {
      const profileUser = await removeProfileAvatar();
      setUser(profileUser);
      toast.success("Profile photo removed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove your profile photo.",
      );
    } finally {
      setIsAvatarSubmitting(false);
    }
  };

  const resetProfileForm = () => {
    if (!user) {
      return;
    }

    setFormData({
      displayName: user.displayName,
      username: user.username,
      email: user.email,
      major: user.major,
      university: user.university,
      year: user.year,
      bio: user.bio,
    });
  };

  const resetNotificationSettings = () => {
    if (!user) {
      return;
    }

    setNotificationSettings(user.settings.notifications);
  };

  const resetPrivacySettings = () => {
    if (!user) {
      return;
    }

    setPrivacySettings({
      showProfilePublicly: user.settings.showProfilePublicly,
      showGpaOnProfile: user.settings.showGpaOnProfile,
      allowLeagueInvitations: user.settings.allowLeagueInvitations,
    });
  };

  const resetCourses = () => {
    if (!user) {
      setCourses([""]);
      setCoursesErrorMessage("");
      return;
    }

    setCourses(user.courses.length > 0 ? user.courses : [""]);
    setCoursesErrorMessage("");
  };

  return {
    currentTab,
    courses,
    coursesErrorMessage,
    formData,
    isAvatarSubmitting,
    hasUnsavedChanges,
    notificationSettings,
    privacySettings,
    setCourses,
    setCoursesErrorMessage,
    setFormData,
    setNotificationSettings,
    setPrivacySettings,
    setTab,
    user,
    handleSaveCourses,
    handleSaveNotifications,
    handleSavePrivacy,
    handleSavePrivacyTab,
    handleSaveProfile,
    handleUploadAvatar,
    handleRemoveAvatar,
    resetCourses,
    resetNotificationSettings,
    resetPrivacySettings,
    resetProfileForm,
  };
}
