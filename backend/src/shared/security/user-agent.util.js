"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseUserAgent = parseUserAgent;

const BROWSER_PATTERNS = [
  { name: "Edge", regex: /Edg\/([\d.]+)/ },
  { name: "Opera", regex: /OPR\/([\d.]+)/ },
  { name: "Chrome", regex: /Chrome\/([\d.]+)/ },
  { name: "Firefox", regex: /Firefox\/([\d.]+)/ },
  { name: "Safari", regex: /Version\/([\d.]+).*Safari\// },
];
const DEVICE_LABELS = [
  { label: "Windows PC", regex: /Windows NT/ },
  { label: "Mac", regex: /Mac OS X/ },
  { label: "iPhone/iPad", regex: /iPhone|iPad|iPod/ },
  { label: "Android device", regex: /Android/ },
  { label: "Linux PC", regex: /Linux/ },
];
function parseUserAgent(userAgent) {
  if (!userAgent) return { browser: null, deviceName: null };
  const browserMatch = BROWSER_PATTERNS.find(({ regex }) =>
    regex.test(userAgent),
  );
  const deviceMatch = DEVICE_LABELS.find(({ regex }) => regex.test(userAgent));
  const version = browserMatch
    ? browserMatch.regex.exec(userAgent)?.[1]?.split(".")[0]
    : null;
  return {
    browser: browserMatch
      ? `${browserMatch.name}${version ? ` ${version}` : ""}`
      : null,
    deviceName: deviceMatch?.label ?? "Unknown device",
  };
}
