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
// every Pento drawing becomes the friend the child picked (chip handled above)
const friend = [/(<svg class="body" width="[\d.]+" height="[\d.]+" viewBox="0 0 120 170" aria-hidden="true")>[\s\S]*?<\/svg>/g, `$1 dc-html="{{charInner}}"></svg>`];
// the chef hat sits a little lower on shorter friends
const hat = [/(<path d="M36 38 V22[\s\S]*?)(<\/g>)/, `<g style="transform: translateY({{hatDy}}px)">$1</g>$2`];
// 패턴 레벨 5: a made-up rule cannot be checked by choosing, so it is "find the rule around a blank"
const ownRule = ['나만의 규칙 만들기', '빈 곳 규칙 찾기'];
// 셈 빵집: every 식빵 drawing becomes the bread picked in the 빵 도감 (2026-12-21), and the book button names it
const pickedBread = [/(<svg class="(?:tb)?" viewBox="-62 -110 124 118"[^>]*)>[\s\S]*?<\/svg>/g, '$1 dc-html="{{breadInner}}"></svg>'];
const breadName = ['오늘의 빵 · 식빵', '오늘의 빵 · {{breadName}}'];
const friendName = [/aria-label="펜토"/g, 'aria-label="{{charName}}"'];
export default {
  Subject: [friend, pickedBread, breadName], PhoneSubject: [friend, pickedBread, breadName], SubjectThink: [...unitCheck, friend, ownRule], PhoneSubjectThink: [...unitCheck, friend, ownRule],
  Home: [...home, friend, friendName], PhoneHome: [...home, friend, friendName],
  OnboardingBg: onboarding,
};
