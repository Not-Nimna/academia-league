export const MOBILE_VIEWPORT_QUERY = "(max-width: 767px)";

export function isMobileViewport() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(MOBILE_VIEWPORT_QUERY).matches
  );
}

export function getParticipantEntryPath(needsParticipantOnboarding?: boolean) {
  return needsParticipantOnboarding ? "/participant-onboarding" : "/leagues";
}
