// Literal text in a design screen that the app fills with real data.
// Each entry: [text as it appears in the .dc.html, replacement with a {{value}} the app provides].
// the friend picked at first run, in the name chip (top right)
const chip = [/<span class="talk mini" role="img" aria-label="펜토" (style="[^"]*")><svg class="body" width="([\d.]+)" height="([\d.]+)"[^>]*>[\s\S]*?<\/svg>/, `<span class="talk mini" role="img" aria-label="{{charName}}" $1>{{charIcon}}`];
// tapping the name chip opens the profile picker
const chipBtn = [/<button (style="[^"]*")>(\s*<span class="talk mini")/, `<button onClick="{{openProfiles}}" aria-label="프로필 바꾸기" $1>$2`];
const home = [
  chipBtn,
  chip,
  ['>이로빈<', '>{{profileName}}<'],
  ['오늘은 12월 16일 수요일', '오늘은 {{todayMD}} {{todayW}}요일'],
  ['>12월 16일<', '>{{todayMD}}<'],
  ['color: #B53A20">수<', 'color: #B53A20">{{todayW}}<'],
];
const onboarding = [['프로필 1 / 3', '프로필 {{profileNo}} / 3']];
// cleared-unit check badges on the shelf / tower (shown from real progress later)
const unitCheck = [['"><circle r="12" fill="#3DBE6B"', '" class="ucheck"><circle r="12" fill="#3DBE6B"']];
// oven-dial levels: an invisible ring around each number so it is big enough to tap (64pt tablet, 48pt phone)
const dialHit = (r) => [/(onClick="\{\{pick_l\d\}\}">)(<circle class="ring" cx="([\d.]+)" cy="([\d.]+)")/g, `$1<circle class="hit" cx="$3" cy="$4" r="${r}" fill="transparent"/>$2`];
export default {
  Subject: [...unitCheck, dialHit(34)], PhoneSubject: [...unitCheck, dialHit(24)], SubjectThink: unitCheck, PhoneSubjectThink: unitCheck,
  Home: home, PhoneHome: home,
  OnboardingBg: onboarding,
};
