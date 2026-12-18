/**
 * Correctif Windows pour les projets placés dans OneDrive.
 *
 * OneDrive transforme les fichiers en « points d'analyse » (reparse points
 * de type cloud). Quand Metro parcourt les dossiers (`fs.readdir` avec
 * `withFileTypes`), Windows les présente comme des liens symboliques ;
 * Metro essaie alors de lire leur cible (`readlink`) et plante avec
 * « EINVAL: invalid argument, readlink ».
 *
 * `fs.lstat`, lui, renvoie le vrai type (fichier ou dossier). Ce correctif
 * revérifie avec `lstat` chaque entrée annoncée comme lien et corrige son
 * type si ce n'est pas un vrai lien symbolique. Les vrais liens ne sont
 * pas modifiés. Sans effet hors Windows.
 */
const path = require('path');

function correctDirent(fsModule, directory, entry) {
  let stat;
  try {
    stat = fsModule.lstatSync(path.join(String(directory), entry.name));
  } catch {
    return;
  }
  if (stat.isSymbolicLink()) return;
  const isDirectory = stat.isDirectory();
  const isFile = stat.isFile();
  entry.isSymbolicLink = () => false;
  entry.isDirectory = () => isDirectory;
  entry.isFile = () => isFile;
}

function correctEntries(fsModule, directory, entries) {
  for (const entry of entries) {
    if (entry && typeof entry === 'object' && entry.isSymbolicLink()) {
      correctDirent(fsModule, directory, entry);
    }
  }
}

function applyWindowsCloudFilesFix(fsModule, platform = process.platform) {
  if (platform !== 'win32' || fsModule.readdir.__sportnerCloudFix) return false;

  const originalReaddir = fsModule.readdir;
  function readdirWithCloudFix(directory, options, callback) {
    const withFileTypes = options && typeof options === 'object' && options.withFileTypes;
    if (!withFileTypes || typeof callback !== 'function') {
      return originalReaddir.apply(fsModule, arguments);
    }
    return originalReaddir.call(fsModule, directory, options, (error, entries) => {
      if (!error && entries) correctEntries(fsModule, directory, entries);
      callback(error, entries);
    });
  }
  readdirWithCloudFix.__sportnerCloudFix = true;
  fsModule.readdir = readdirWithCloudFix;
  return true;
}

module.exports = { applyWindowsCloudFilesFix };
