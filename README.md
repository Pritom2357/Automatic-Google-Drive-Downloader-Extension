# Drive Auto Downloader

![The extension listing new files, downloading them, and in dark mode](docs/cover.jpg)

## The problem

My university shares lecture files through Google Drive folders. On a normal day, five new files appear in five different folders. To keep a copy, I had to open each folder, work out what was new, download the files one by one and put them in the right place on my computer. Every day. Miss a few days and there are dozens to sort out.

Google's own sync app wasn't the answer for me. It uses up Drive storage and syncs everything, with little say in what I get.

## The solution

A Chrome extension that does the checking. Paste the folder's link once and choose where files should go. After that:

1. Open the extension and press **Check Delta**.
2. See exactly which files you don't have yet.
3. Press **Download**. Each file lands in the same folder structure as in Drive.

You can pause, skip a file, hide files you never want, and close the window while it keeps working.

## The thinking behind it

- **Compare first, download second.** The extension looks at both sides, Drive and your computer, and shows only the difference. Nothing downloads until you say so.
- **Let each part do what it's good at.** A browser extension can't freely write files on your computer. So the extension handles sign-in and buttons, a small server on your machine compares the folders, and a Python script saves the files.
- **Only ask to read.** The extension requests read-only access to Drive, so it can't change or delete anything there.
- **Big files shouldn't break it.** Files arrive in small pieces, which is what makes pausing possible.

## The results

What used to be a daily round of five folders is now one click. I built it for my own courses.

| Downloading, with pause and skip | Managing files |
|---|---|
| <img src="docs/downloading.jpg" width="330" alt="Download progress with pause and skip buttons"> | ![File manager showing local, missing and hidden files](docs/file-manager.jpg) |

**One limit to know about:** it finds files you *don't have*. If someone replaces a file in Drive with a new version under the same name, it won't notice yet. Delete your old copy and check again to get the new one.

<sub>Screenshots show the real extension with sample files.</sub>

## Set it up

You need Chrome 114 or newer, Node.js 16+, Python 3.7+, and a free Google Cloud client ID. The full walkthrough is in [EXTENSION_SETUP.md](EXTENSION_SETUP.md). In short:

```bash
git clone https://github.com/Pritom2357/Automatic-Google-Drive-Downloader-Extension.git
cd Automatic-Google-Drive-Downloader-Extension

# 1. put your client ID in extension/manifest.json, then build the extension
cd extension && npm install && npm run build

# 2. start the helper that runs on your computer
cd ../backend && npm install && pip install -r python/requirements.txt
npm run dev
```

Then open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick `extension/dist`.

## Learn more

- [How to use every feature](USER_GUIDE_NEW_FEATURES.md)
- [How it works inside](docs/HOW_IT_WORKS.md): the stack, the files and each step
- [How to contribute](CONTRIBUTING.md) and [what changed](CHANGELOG.md)

MIT License.
