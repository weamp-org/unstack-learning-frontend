import { isIos } from "@/lib/install";

/** Step copy shared by the Settings card and the dashboard card. */
export const IOS_INSTALL_HINT = "tap the Share button, then Add to Home Screen";

export interface InstallGuide {
  intro: string;
  steps: string[];
  note?: string;
}

/**
 * Browser-specific manual install steps for the guide dialog. There is no API
 * that reports whether a browser can install the site, so the steps are chosen
 * from the user agent and stay honest about what the browser offers —
 * Firefox, for instance, does not install sites as apps at all. Call only in
 * the browser (it reads `navigator.userAgent`).
 */
export function installGuide(): InstallGuide {
  const ua = navigator.userAgent;

  if (isIos()) {
    // Chrome, Firefox, Edge, and Opera on iOS are WebKit skins; Home Screen
    // installs as a standalone app are a Safari feature.
    const nonSafari = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    return {
      intro: nonSafari
        ? "Home Screen installs work from Safari. Open this page in Safari, then:"
        : "Add Unstack Learning to your Home Screen for a full-screen app with its own icon:",
      steps: [
        "Tap the Share button in the toolbar.",
        "Tap Add to Home Screen.",
        "Tap Add.",
      ],
      note: "Installing also lets you turn on notifications on iPhone and iPad.",
    };
  }

  if (/android/i.test(ua)) {
    if (/firefox/i.test(ua)) {
      return {
        intro:
          "Firefox on Android can't install web apps. Open this page in Chrome to install Unstack Learning.",
        steps: [
          "Copy this page's address.",
          "Open it in Chrome.",
          "Tap the ⋮ menu, then Install app.",
        ],
      };
    }
    return {
      intro: "Add Unstack Learning to your Home Screen:",
      steps: [
        "Tap the ⋮ menu in the browser toolbar.",
        "Tap Install app or Add to Home screen.",
        "Confirm by tapping Install.",
      ],
      note: "If there's no Install option, your browser hasn't offered it yet — keep using the site and try again later.",
    };
  }

  if (/firefox/i.test(ua)) {
    return {
      intro:
        "Firefox doesn't install websites as apps. Open this page in Chrome, Edge, or Safari to install Unstack Learning.",
      steps: [],
    };
  }

  if (/safari/i.test(ua) && !/chrome|chromium|edg/i.test(ua)) {
    return {
      intro: "Add Unstack Learning to your Dock:",
      steps: ["Open the File menu.", "Choose Add to Dock…", "Click Add."],
    };
  }

  if (/chrome|chromium|edg/i.test(ua)) {
    return {
      intro: "Install Unstack Learning as a desktop app from your browser:",
      steps: [
        "Open the browser menu (⋮ in Chrome, … in Edge).",
        "Choose Install app, or Install this site as an app in Edge.",
        "Confirm by clicking Install.",
      ],
      note: "You can also click the install icon in the address bar when it appears.",
    };
  }

  return {
    intro:
      "Your browser may not support installing web apps. Open this page in Chrome, Edge, or Safari to install Unstack Learning.",
    steps: [],
  };
}
