// Storyboard for the explainer video. Each scene: id, group (citizen | institution | null), persona (en, kn),
// lines (en, kn) shown as on-screen text and captions, screens to show, and duration in seconds.
// Screens: [file, device ('web' | 'phone'), focus [x%, y%, zoom] or null, tap [x%, y%] (optional)].
module.exports = [
  { id: 'intro', dur: 5, title: ['BhuVazhi', 'ಭೂವಳಿ'], lines: [['Find the history around you. Help protect it.', 'ನಿಮ್ಮ ಸುತ್ತಲಿನ ಇತಿಹಾಸ ಹುಡುಕಿ. ಅದನ್ನು ಉಳಿಸಲು ನೆರವಾಗಿ.']] },
  { id: 'why', dur: 7, title: ['Why BhuVazhi', 'ಏಕೆ ಭೂವಳಿ'], lines: [
    ['Karnataka has thousands of hero stones, inscriptions, kalyanis and forts.', 'ಕರ್ನಾಟಕದಲ್ಲಿ ಸಾವಿರಾರು ವೀರಗಲ್ಲು, ಶಾಸನ, ಕಲ್ಯಾಣಿ ಮತ್ತು ಕೋಟೆಗಳಿವೆ.'],
    ['Their records are scattered, and many are at risk.', 'ಅವುಗಳ ದಾಖಲೆಗಳು ಚದುರಿವೆ, ಹಲವು ಅಪಾಯದಲ್ಲಿವೆ.'],
    ['BhuVazhi links every record, and turns a report into a case that someone must answer.', 'ಭೂವಳಿ ಎಲ್ಲ ದಾಖಲೆಗಳನ್ನು ಜೋಡಿಸುತ್ತದೆ, ವರದಿಯನ್ನು ಯಾರಾದರೂ ಉತ್ತರಿಸಲೇಬೇಕಾದ ಪ್ರಕರಣವಾಗಿಸುತ್ತದೆ.']] },
  { id: 'people', dur: 6, title: ['Who uses it', 'ಯಾರು ಬಳಸುತ್ತಾರೆ'], lines: [['Citizens find, check and report. Institutions answer, step by step.', 'ನಾಗರಿಕರು ಹುಡುಕುತ್ತಾರೆ, ಪರಿಶೀಲಿಸುತ್ತಾರೆ, ವರದಿ ಮಾಡುತ್ತಾರೆ. ಸಂಸ್ಥೆಗಳು ಹಂತ ಹಂತವಾಗಿ ಉತ್ತರಿಸುತ್ತವೆ.']] },

  { id: 'visitor', group: 'citizen', icon: 'map', dur: 8, persona: ['Visitor or student', 'ಪ್ರವಾಸಿ ಅಥವಾ ವಿದ್ಯಾರ್ಥಿ'], lines: [
    ['Explore the map. Shape and colour show who protects each site.', 'ನಕ್ಷೆ ಅನ್ವೇಷಿಸಿ. ಆಕಾರ ಮತ್ತು ಬಣ್ಣ ಸಂರಕ್ಷಣೆಯನ್ನು ತೋರಿಸುತ್ತವೆ.'],
    ['Every site page shows its story and every source side by side.', 'ಪ್ರತಿ ತಾಣದ ಪುಟದಲ್ಲಿ ಕಥೆ ಮತ್ತು ಎಲ್ಲ ಮೂಲಗಳು ಅಕ್ಕಪಕ್ಕದಲ್ಲಿ.']],
    screens: [['explore.png', 'web', [62, 45, 1.25]], ['site.png', 'web', [40, 40, 1.15]]] },
  { id: 'contributor', group: 'citizen', icon: 'camera', dur: 8, persona: ['Local contributor', 'ಸ್ಥಳೀಯ ಕೊಡುಗೆದಾರ'], lines: [
    ['At a site, say how it looks today and take two photos.', 'ತಾಣದಲ್ಲಿ, ಇಂದು ಅದು ಹೇಗಿದೆ ಎಂದು ತಿಳಿಸಿ, ಎರಡು ಫೋಟೋ ತೆಗೆಯಿರಿ.'],
    ['No signal? It saves on the phone and uploads later.', 'ಸಿಗ್ನಲ್ ಇಲ್ಲವೇ? ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದು ನಂತರ ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತದೆ.']],
    screens: [['m-check.png', 'phone', null, [50, 43]], ['m-queue.png', 'phone', null, [50, 27]]] },
  { id: 'reporter', group: 'citizen', icon: 'flag', dur: 8, persona: ['Citizen reporter', 'ವರದಿ ಮಾಡುವ ನಾಗರಿಕ'], lines: [
    ['Found a stone on no record? Report it in four short steps.', 'ಯಾವ ದಾಖಲೆಯಲ್ಲೂ ಇಲ್ಲದ ಕಲ್ಲು? ನಾಲ್ಕು ಹಂತಗಳಲ್ಲಿ ವರದಿ ಮಾಡಿ.'],
    ['You get a case number, and watch the ring fill as it moves.', 'ಪ್ರಕರಣ ಸಂಖ್ಯೆ ಸಿಗುತ್ತದೆ; ಮುಂದುವರಿದಂತೆ ಉಂಗುರ ತುಂಬುತ್ತದೆ.']],
    screens: [['report.png', 'web', [45, 50, 1.2]], ['track.png', 'web', [30, 35, 1.3]]] },
  { id: 'escalate', group: 'citizen', icon: 'alert', dur: 5, persona: ['When a case stalls', 'ಪ್ರಕರಣ ನಿಂತಾಗ'], lines: [
    ['Past its time limit, file a grievance on iPGRS, Janaspandana, CPGRAMS or RTI.', 'ಕಾಲಮಿತಿ ದಾಟಿದರೆ iPGRS, ಜನಸ್ಪಂದನ, CPGRAMS ಅಥವಾ RTI ಯಲ್ಲಿ ದೂರು ಸಲ್ಲಿಸಿ.']],
    screens: [['m-escalate.png', 'phone', null, [50, 88]]] },

  { id: 'switch', dur: 2, title: ['Institutions', 'ಸಂಸ್ಥೆಗಳು'], lines: [['The people who move a case forward.', 'ಪ್ರಕರಣವನ್ನು ಮುಂದೆ ಸಾಗಿಸುವವರು.']] },
  { id: 'moderator', group: 'institution', icon: 'board', dur: 6.5, step: 1, persona: ['Moderator', 'ಮಾಡರೇಟರ್'], lines: [
    ['One board shows every case and every deadline.', 'ಒಂದೇ ಫಲಕದಲ್ಲಿ ಎಲ್ಲ ಪ್ರಕರಣಗಳು, ಎಲ್ಲ ಗಡುವುಗಳು.'],
    ['Triage checks photos and merges duplicates within 150 m.', 'ಫೋಟೋ ಪರಿಶೀಲನೆ; 150 ಮೀ ಒಳಗಿನ ನಕಲುಗಳ ವಿಲೀನ.']],
    screens: [['board.png', 'web', [40, 40, 1.15]], ['triage.png', 'web', [40, 35, 1.2]]] },
  { id: 'tahsildar', group: 'institution', icon: 'land', dur: 6.5, step: 2, persona: ['Tahsildar · Revenue', 'ತಹಶೀಲ್ದಾರ್ · ಕಂದಾಯ'], lines: [
    ['No account needed. A secure link opens one case.', 'ಖಾತೆ ಬೇಕಿಲ್ಲ. ಸುರಕ್ಷಿತ ಲಿಂಕ್ ಒಂದು ಪ್ರಕರಣ ತೆರೆಯುತ್ತದೆ.'],
    ['Confirm the land status and survey number, then sign.', 'ಭೂಮಿಯ ಸ್ಥಿತಿ ಮತ್ತು ಸರ್ವೆ ಸಂಖ್ಯೆ ದೃಢಪಡಿಸಿ, ಸಹಿ ಮಾಡಿ.']],
    screens: [['o-tahsildar.png', 'phone', null, [50, 30]]] },
  { id: 'scholar', group: 'institution', icon: 'book', dur: 6, step: 3, persona: ['Scholar · Epigraphist', 'ವಿದ್ವಾಂಸ · ಶಾಸನತಜ್ಞ'], lines: [
    ['Two scholars date the find and read the inscription.', 'ಇಬ್ಬರು ವಿದ್ವಾಂಸರು ಕಾಲ ನಿರ್ಧರಿಸಿ ಶಾಸನ ಓದುತ್ತಾರೆ.'],
    ['Over 100 years old qualifies it for protection.', '100 ವರ್ಷಕ್ಕಿಂತ ಹಳೆಯದು ಸಂರಕ್ಷಣೆಗೆ ಅರ್ಹ.']],
    screens: [['scholar.png', 'web', [40, 50, 1.25]]] },
  { id: 'govt', group: 'institution', icon: 'shield', dur: 7.5, step: 4, persona: ['DAMH, ASI or Muzrai', 'DAMH, ASI ಅಥವಾ ಮುಜರಾಯಿ'], lines: [
    ['Track A goes to the archaeology department. Track B, temple property, goes to Muzrai.', 'ಮಾರ್ಗ A ಪುರಾತತ್ವ ಇಲಾಖೆಗೆ. ಮಾರ್ಗ B, ದೇವಾಲಯ ಆಸ್ತಿ, ಮುಜರಾಯಿಗೆ.'],
    ['BhuVazhi prepares the dossier, ready to sign.', 'ಭೂವಳಿ ಸಹಿಗೆ ಸಿದ್ಧ ದಸ್ತಾವೇಜು ತಯಾರಿಸುತ್ತದೆ.']],
    screens: [['govt.png', 'web', [40, 50, 1.2]], ['dossier.png', 'web', [50, 35, 1.15]]] },
  { id: 'custodian', group: 'institution', icon: 'key', dur: 6, step: 5, persona: ['Custodian · Panchayat or department', 'ಸುಪರ್ದಿದಾರ · ಪಂಚಾಯತ್ ಅಥವಾ ಇಲಾಖೆ'], lines: [
    ['Accept responsibility for the site.', 'ತಾಣದ ಜವಾಬ್ದಾರಿ ಸ್ವೀಕರಿಸಿ.'],
    ['Only then is the exact location released.', 'ಆಗ ಮಾತ್ರ ನಿಖರ ಸ್ಥಳ ಬಿಡುಗಡೆ.']],
    screens: [['o-custodian.png', 'phone', null, [50, 60]]] },
  { id: 'planner', group: 'institution', icon: 'layers', dur: 6.5, persona: ['Urban planner', 'ನಗರ ಯೋಜಕ'], lines: [
    ['Check a road or building footprint against heritage sites before work starts.', 'ಕೆಲಸಕ್ಕೂ ಮುನ್ನ ರಸ್ತೆ ಅಥವಾ ಕಟ್ಟಡ ವಿನ್ಯಾಸವನ್ನು ಪರಂಪರೆ ತಾಣಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.']],
    screens: [['planner.png', 'web', [55, 45, 1.2]]] },
  { id: 'tourism', group: 'institution', icon: 'globe', dur: 5.5, step: 6, persona: ['Tourism and transit', 'ಪ್ರವಾಸೋದ್ಯಮ ಮತ್ತು ಸಾರಿಗೆ'], lines: [
    ['Protected sites go live on the public map and in travel listings.', 'ಸಂರಕ್ಷಿತ ತಾಣಗಳು ಸಾರ್ವಜನಿಕ ನಕ್ಷೆ ಮತ್ತು ಪ್ರವಾಸ ಪಟ್ಟಿಗಳಲ್ಲಿ.']],
    screens: [['live.png', 'web', [40, 50, 1.2]]] },

  { id: 'recap', dur: 7, title: ['Six steps to protection', 'ಸಂರಕ್ಷಣೆಗೆ ಆರು ಹಂತಗಳು'], lines: [['Each step has an owner and a time limit. Exact locations stay hidden until a custodian is in place.', 'ಪ್ರತಿ ಹಂತಕ್ಕೆ ಹೊಣೆಗಾರ ಮತ್ತು ಕಾಲಮಿತಿ. ಸುಪರ್ದಿದಾರ ಬರುವವರೆಗೆ ನಿಖರ ಸ್ಥಳ ಗುಪ್ತ.']] },
  { id: 'outro', dur: 5, title: ['BhuVazhi', 'ಭೂವಳಿ'], lines: [['Open source. Kannada and English. Try the prototype: sudomanju.github.io/bhuvazhi-app', 'ಮುಕ್ತ ಮೂಲ. ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್. ಮಾದರಿ ಪ್ರಯತ್ನಿಸಿ: sudomanju.github.io/bhuvazhi-app']] },
];
