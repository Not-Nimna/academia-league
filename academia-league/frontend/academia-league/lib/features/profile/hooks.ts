"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getProfileUser,
  saveNotificationPreferences,
  savePrivacyPreferences,
  saveProfileDetails,
} from "@/lib/features/profile/api";
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_PRIVACY_SETTINGS,
  DEFAULT_PROFILE_FORM,
  PROFILE_ROUTES,
  PROFILE_TABS,
} from "@/lib/features/profile/constants";
import type {
  NotificationSettings,
  PrivacySettings,
  ProfileFormData,
  ProfileTabId,
  ProfileUser,
} from "@/lib/features/profile/types";

function isProfileTab(value: string | null): value is ProfileTabId {
  return PROFILE_TABS.some((tab) => tab.id === value);
}

export function useProfileSettings() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>(DEFAULT_PROFILE_FORM);
  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);
  const [privacySettings, setPrivacySettings] =
    useState<PrivacySettings>(DEFAULT_PRIVACY_SETTINGS);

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
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const currentTab: ProfileTabId = useMemo(() => {
    const tab = searchParams.get("tab");
    return isProfileTab(tab) ? tab : "personal";
  }, [searchParams]);

  const setTab = (tabId: ProfileTabId) => {
    router.push(`${PROFILE_ROUTES.settings}?tab=${tabId}`);
  };

  const handleSaveProfile = async () => {
    const savedForm = await saveProfileDetails(formData);
    setFormData(savedForm);
    setUser((currentUser) =>
      currentUser ? { ...currentUser, ...savedForm } : currentUser,
    );
  };

  const handleSaveNotifications = async () => {
    const savedSettings =
      await saveNotificationPreferences(notificationSettings);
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

  return {
    currentTab,
    formData,
    notificationSettings,
    privacySettings,
    setFormData,
    setNotificationSettings,
    setPrivacySettings,
    setTab,
    user,
    handleSaveNotifications,
    handleSavePrivacy,
    handleSaveProfile,
    resetNotificationSettings,
    resetPrivacySettings,
    resetProfileForm,
  };
}
