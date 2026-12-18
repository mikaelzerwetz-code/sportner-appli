// Configuration Metro : celle d'Expo par défaut, plus un correctif pour
// les projets dans OneDrive sous Windows (voir metro/windowsCloudFilesFix.js).
const fs = require('fs');
const { getDefaultConfig } = require('expo/metro-config');

const { applyWindowsCloudFilesFix } = require('./metro/windowsCloudFilesFix');

applyWindowsCloudFilesFix(fs);

module.exports = getDefaultConfig(__dirname);
