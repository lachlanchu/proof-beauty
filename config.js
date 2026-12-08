// Settings you are expected to change. Nothing else needs editing to run the study.

window.SURVEY_CONFIG = {
  // Paste the Google Apps Script web-app URL here (it ends in /exec).
  // Leave it empty to run in preview mode: nothing is sent anywhere, and at the
  // end the page offers the responses as a file to download instead.
  endpoint: "https://script.google.com/macros/s/AKfycbzFt4H3hH_9_Z7tDoObECw3Qx0SEI9BCM9mbkpbF_VAWfmiBaT0KUNmy7FqdI_kfDhYoA/exec",

  // Shown in the footer of every screen, and on the last screen with a button that
  // opens a Gmail message to this address. Leave empty to hide both.
  contact: "lsc2184@columbia.edu",

  // How many pairs each reader sees. Readers who skip the background questions,
  // or answer "high school", only see level-1 pairs, of which there are 10.
  pairsPerSession: 10,

  // Time shown on the first screen. Leave empty to show an estimate of
  // 1.5 to 2 minutes per pair.
  minutes: ""
};
