import { describe, expect, it, jest } from '@jest/globals';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { applyWindowsCloudFilesFix } = require('../metro/windowsCloudFilesFix');

type FakeDirent = {
  name: string;
  isSymbolicLink: () => boolean;
  isDirectory: () => boolean;
  isFile: () => boolean;
};

function dirent(name: string, kind: 'link' | 'file' | 'dir'): FakeDirent {
  return {
    name,
    isSymbolicLink: () => kind === 'link',
    isDirectory: () => kind === 'dir',
    isFile: () => kind === 'file',
  };
}

function fakeFs(entries: FakeDirent[], realKinds: Record<string, 'link' | 'file' | 'dir'>) {
  return {
    readdir: jest.fn(
      (_dir: string, _options: unknown, callback: (e: null, r: FakeDirent[]) => void) =>
        callback(null, entries),
    ),
    lstatSync: jest.fn((file: string) => {
      const kind = realKinds[file.split(/[\\/]/).pop() as string];
      return {
        isSymbolicLink: () => kind === 'link',
        isDirectory: () => kind === 'dir',
        isFile: () => kind === 'file',
      };
    }),
  };
}

function readdir(fs: ReturnType<typeof fakeFs>): Promise<FakeDirent[]> {
  return new Promise((resolve) => {
    (
      fs.readdir as unknown as (
        d: string,
        o: object,
        cb: (e: null, r: FakeDirent[]) => void,
      ) => void
    )('C:/projet', { withFileTypes: true }, (_error, result) => resolve(result));
  });
}

describe('Correctif OneDrive pour Metro', () => {
  it('un fichier OneDrive annoncé comme lien redevient un fichier', async () => {
    const fs = fakeFs([dirent('lucas.jpg', 'link'), dirent('assets', 'link')], {
      'lucas.jpg': 'file',
      assets: 'dir',
    });
    expect(applyWindowsCloudFilesFix(fs, 'win32')).toBe(true);

    const [photo, folder] = await readdir(fs);
    expect(photo.isSymbolicLink()).toBe(false);
    expect(photo.isFile()).toBe(true);
    expect(folder.isSymbolicLink()).toBe(false);
    expect(folder.isDirectory()).toBe(true);
  });

  it('un vrai lien symbolique reste un lien', async () => {
    const fs = fakeFs([dirent('lien', 'link')], { lien: 'link' });
    applyWindowsCloudFilesFix(fs, 'win32');
    const [link] = await readdir(fs);
    expect(link.isSymbolicLink()).toBe(true);
  });

  it('sans effet hors Windows, et appliqué une seule fois', () => {
    const fs = fakeFs([], {});
    const original = fs.readdir;
    expect(applyWindowsCloudFilesFix(fs, 'darwin')).toBe(false);
    expect(fs.readdir).toBe(original);
    expect(applyWindowsCloudFilesFix(fs, 'win32')).toBe(true);
    expect(applyWindowsCloudFilesFix(fs, 'win32')).toBe(false);
  });
});
