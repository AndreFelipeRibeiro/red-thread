// The second download (Notion "Speed: the first visit on a mid-range phone").
// The Explainers, everything about films and series outside the MCU, and the
// questions search answers: about a quarter of the app's script, and nothing
// most pages need to draw their first screen. The app asks for this file once
// that screen is up, or before it for a page that is about one of these
// (src/lib/later.ts). Import from here only through that file, so the first
// download never picks it up again.
export { ExplainerLinks } from './explainer';
export { ExplainersPage } from './explainers-page';
export { OutsideBody, isOutside, outsideLabel, outsidePageTitle, outsideTouches } from './outside-panel';
export { EXPLAINERS, STUDIO_LINES } from '../data/explainers-data';
export { chapterPlaces } from '../data/every-earth-data';
export { OUTSIDE_WORKS, OUTSIDE_CHARACTERS, OUTSIDE_EARTHS } from '../data/outside-data';
export { DATA_QUESTIONS, GUIDE_NEXT, QUESTIONS_TO_TRY, QUESTION_NEXT, QUESTION_ORDER, QUESTION_TOPICS, SEARCH_QUESTIONS } from '../data/search-questions';
export { askAnyStart, askBegins, askGuide, askHolds, askName, askNameIn, askNames, askPlays, askStart, askTemplate, askTopic, askUnfinished } from '../lib/search-ask';
