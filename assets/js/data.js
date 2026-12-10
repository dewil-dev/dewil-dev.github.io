/**
 * Whytezz ROMs — verified release data.
 *
 * Every value in this file was copied from the GitHub release pages, the
 * release asset lists, the INSTALLATION.md guides or the previous website
 * (snapshot of December 7, 2026). Nothing here is estimated.
 *
 * This data is the offline fallback. When the GitHub API is reachable the
 * site refreshes assets, sizes, dates and release notes automatically
 * (see github.js / lib.js → mergeApiReleases).
 *
 * Unknown values are `null` and are displayed as "Not stated".
 */

export const SITE = {
  name: 'Whytezz ROMs',
  url: 'https://dewil-dev.github.io/',
  owner: 'dewil-dev',
  maintainer: 'dewil-dev',
  telegram: 'https://t.me/whytezz_roms',
  filesChannel: 'https://t.me/whytezz_files',
  maintainerTelegram: 'https://t.me/identify_lab',
  github: 'https://github.com/dewil-dev',
  websiteRepo: 'https://github.com/dewil-dev/dewil-dev.github.io',
  kernelRepo: 'https://github.com/dewil-dev/kernel_xiaomi_gale',
  rootGuide: 'https://github.com/dewil-dev/infinity_gale_releases/blob/main/ROOT_AND_KERNEL.md',
  devices: [
    { name: 'Redmi 13C', codename: 'gale' },
    { name: 'POCO C65', codename: 'gust' },
  ],
  soc: 'MediaTek Helio G85',
  android: '17',
  kernel: 'Linux 4.19.325',
  snapshot: '2026-12-10',
};

const GH = (repo) => `https://github.com/dewil-dev/${repo}`;

/* --------------------------------------------------------------------------
 * Installation guides — transcribed from each repository's INSTALLATION.md.
 * `{zip}` is replaced with the ROM ZIP of the release being viewed.
 * `forTags` lists the releases the maintainer links the guide to.
 * ------------------------------------------------------------------------ */

const GUIDES = {
  evolution: {
    url: `${GH('evolution_gale_releases')}/blob/main/INSTALLATION.md`,
    title: 'Evolution X — Installation Guide',
    forTags: ['v12.4'],
    requirements: [
      'Unlocked bootloader.',
      'Latest Android Platform Tools.',
      'A computer and a reliable USB cable.',
      'At least 50% battery.',
      'Backup of all important data.',
    ],
    downloads: 'Download the ROM, boot.img and dtbo.img from the same release.',
    warning: 'A clean installation will erase all user data.',
    steps: [
      { text: 'Reboot into Fastboot mode:', cmd: ['adb reboot bootloader'] },
      {
        text: 'Flash the recovery-containing boot image and DTBO:',
        cmd: ['fastboot flash boot boot.img', 'fastboot flash dtbo dtbo.img', 'fastboot reboot recovery'],
      },
      { text: 'In recovery, select Factory Reset > Format Data.' },
      { text: 'Select Apply Update > Apply from ADB.' },
      { text: 'Sideload the ROM:', cmd: ['adb sideload {zip}'] },
      { text: 'Reboot into the system, or follow the GApps instructions below.' },
    ],
    extras: [
      {
        title: 'Installing GApps (optional)',
        text: 'BiTGApps ARM64 Android 17 CORE is recommended.',
        steps: [
          'After sideloading the ROM, reboot into recovery.',
          'Select Apply Update > Apply from ADB.',
          'Sideload the compatible GApps ZIP.',
          'Reboot into the system.',
        ],
        after: 'Install GApps before the first system boot.',
      },
      {
        title: 'Updating from Beta 3',
        text: 'A clean installation is recommended. Dirty flashing has not yet been verified for this release.',
      },
    ],
    notes: [
      'Do not relock the bootloader.',
      'Do not flash images intended for other devices.',
      'Do not flash vbmeta images unless specifically instructed.',
      'Root is not included.',
      'The first boot may take several minutes.',
      'This build is signed with AOSP test keys.',
    ],
    logcat: 'adb logcat -b all -d > logcat.txt',
  },

  infinity: {
    url: `${GH('infinity_gale_releases')}/blob/main/INSTALLATION.md`,
    title: 'Project Infinity X — Installation Guide',
    writtenFor: 'v4.2',
    forTags: ['v4.2', 'v4.3'],
    requirements: [
      'Unlocked bootloader',
      'Latest Android Platform Tools',
      'USB cable and PC',
      'At least 50% battery',
      'Backup of personal data',
    ],
    downloads: 'Download the ROM, boot.img and dtbo.img from the same release.',
    warning: 'Formatting data erases all personal data.',
    steps: [
      { text: 'Reboot into fastboot mode.' },
      {
        text: 'Flash the provided images:',
        cmd: ['fastboot flash boot boot.img', 'fastboot flash dtbo dtbo.img', 'fastboot reboot recovery'],
      },
      { text: 'Select Factory Reset and format data.' },
      { text: 'Select Apply Update > Apply from ADB.' },
      { text: 'Sideload the ROM:', cmd: ['adb sideload {zip}'] },
      { text: 'Reboot into system.' },
    ],
    extras: [
      {
        title: 'Optional GApps',
        text: 'GApps for ARM64 Android 17 have been tested and confirmed working. After sideloading the ROM, reboot into recovery and sideload the compatible GApps package before the first system boot.',
      },
      {
        title: 'Optional root',
        text: 'KernelSU works with the compatible Priestess kernel previously tested on Evolution X Android 17. The default Mayuri kernel remains unchanged. Root is optional and not included in the ROM.',
        link: { label: 'Root & custom kernel guide (EN/RU)', url: `${GH('infinity_gale_releases')}/blob/main/ROOT_AND_KERNEL.md` },
      },
    ],
    notes: [
      'Vanilla build without GApps or root.',
      'Initial Setup Wizard is skipped automatically.',
      'Use images from the same ROM release.',
      'Do not relock the bootloader.',
      'Clean installation is recommended.',
    ],
  },

  voltage: {
    url: `${GH('voltage_gale_releases')}/blob/main/INSTALLATION.md`,
    title: 'VoltageOS — Installation guide',
    forTags: ['v6.4-beta.1'],
    requirements: [
      'Unlocked bootloader',
      'Redmi 13C / POCO C65',
      'ADB and Fastboot',
      'Complete backup of your personal data',
      'ROM ZIP, boot.img and dtbo.img from the same release',
    ],
    warning: 'Clean installation erases personal data.',
    steps: [
      { text: 'Reboot into the bootloader:', cmd: ['adb reboot bootloader'] },
      { text: 'Flash the provided images:', cmd: ['fastboot flash boot boot.img', 'fastboot flash dtbo dtbo.img'] },
      { text: 'Reboot into recovery:', cmd: ['fastboot reboot recovery'] },
      { text: 'Select Factory Reset and Format Data.' },
      { text: 'Select Apply Update > Apply from ADB.' },
      { text: 'Sideload the ROM:', cmd: ['adb sideload {zip}'] },
      { text: 'Reboot into the system.' },
    ],
    extras: [
      {
        title: 'Google Apps',
        text: 'This is a Vanilla build. Compatible Android 17 ARM64 GApps may be installed before the first system boot. GApps compatibility is not yet tested.',
      },
    ],
    notes: [
      'Clean installation erases personal data.',
      'Do not relock the bootloader.',
      'Do not mix images from different releases.',
      'Installation procedure and device compatibility are pending beta testing.',
    ],
  },

  lineage: {
    url: `${GH('lineage_gale_releases')}/blob/main/INSTALLATION.md`,
    title: 'LineageOS 24 — Installation Guide',
    forTags: ['v24.0-beta.1'],
    requirements: [
      'Redmi 13C / POCO C65 (gale / gust)',
      'Unlocked bootloader',
      'ADB and Fastboot',
      'ROM ZIP, boot.img and dtbo.img from the same release',
      'Backup of all important data',
    ],
    warning: 'Formatting data will erase your personal files.',
    steps: [
      { text: 'Reboot into Fastboot:', cmd: ['adb reboot bootloader'] },
      { text: 'Flash the recovery boot image and DTBO:', cmd: ['fastboot flash boot boot.img', 'fastboot flash dtbo dtbo.img'] },
      { text: 'Reboot into recovery:', cmd: ['fastboot reboot recovery'] },
      { text: 'Select Factory Reset > Format Data.' },
      { text: 'Select Apply Update > Apply from ADB.' },
      { text: 'Sideload the ROM:', cmd: ['adb sideload {zip}'] },
      { text: 'Reboot system.' },
    ],
    extras: [
      {
        title: 'Optional GApps',
        text: 'This is a Vanilla build. If you need GApps, reboot into recovery after installing the ROM and sideload compatible Android 17 ARM64 GApps before the first system boot.',
      },
    ],
    notes: [
      'Do not relock the bootloader.',
      'Root is not included.',
      'Kernel: Mayuri 4.19.325.',
      'This is an unofficial beta build.',
      'Device testing is pending.',
      'GApps and root compatibility are not yet verified on this build.',
    ],
  },
};

/* --------------------------------------------------------------------------
 * ROM catalog
 * ------------------------------------------------------------------------ */

const CORE_CREDITS = ['LineageOS Team', 'Mayuri-Chan', 'Chizuui'];

export const ROMS = [
  /* ---------------------------------------------------------------- Evo */
  {
    id: 'evolution-x',
    legacyId: 'evo',
    name: 'Evolution X',
    glyph: 'evo',
    color: '#91baff',
    repo: 'evolution_gale_releases',
    track: 'auto',
    tagline: 'Feature-rich Android with extensive personalization.',
    guide: GUIDES.evolution,
    current: ['v12.4'],
    releases: [
      {
        tag: 'v12.4',
        title: 'Evolution X 12.4 | Android 17 | Release',
        version: '12.4',
        label: 'Release',
        channel: 'release',
        variant: 'vanilla',
        published: '2026-12-01T07:41:00Z',
        buildDate: '2026-12-01',
        android: '17',
        kernel: 'Linux 4.19.325 Mayuri',
        spl: null,
        buildType: 'Unofficial',
        status: 'Stable release',
        summary: 'Initial Evolution X 12.4 release for gale/gust with camera, Face Unlock and hardware video encoding fixes.',
        changelog: [
          { title: 'Added', items: [
            'Initial Evolution X 12.4 release for gale/gust.',
            'Device maintainer information in Android version settings.',
            "Direct link to the maintainer's GitHub profile.",
          ] },
          { title: 'Fixed', items: [
            'Camera preview, photo capture and video recording.',
            'Face Unlock functionality.',
            'MediaTek hardware video encoding.',
            'Hardware-accelerated scrcpy screen mirroring.',
            'Camera HAL SELinux permissions.',
            'Legacy VCU logging interface compatibility.',
            'MT6768 ISP synchronization and interface compatibility.',
          ] },
          { title: 'Improved', items: [
            'Standard Dynamic Island style enabled by default.',
            'Updated device maintainer name to dewil-dev.',
            'Retained the tested Mayuri 4.19.325 kernel base.',
          ] },
        ],
        notes: [
          'Vanilla build — GApps are not included.',
          'Root is not included.',
          'SELinux Enforcing configuration.',
          'Signed with AOSP test keys.',
          'BiTGApps CORE is recommended for Google services.',
          'Back up your data before installation.',
        ],
        knownIssues: [
          'ColorOS-style Dynamic Island may display incorrectly around the camera notch.',
          'Minor blur animation stutters may occur.',
        ],
        credits: ['Evolution X Team', ...CORE_CREDITS, '@Mixilver', '@hannahthecutie', '@Tai_n08'],
        assets: [
          { name: 'EvolutionX-17.0-20261201-gale-12.4-Vanilla-Unofficial.zip', size: '1.35 GB', sha256: '40daa86bf3b4f9d602600eccc8ed98e23ef6d623e0d2cd22f7f73032b229a674' },
          { name: 'boot.img', size: '64 MB', sha256: 'f2dbb6698b5a4d148993e93b822903425d1de47e4e22a40b690ca80dfb65adc3' },
          { name: 'dtbo.img', size: '8 MB', sha256: 'c8e7475268fe7597d0a3422284a488de4f83ac1fc230335f321599f5c934c9dd' },
          { name: 'vbmeta.img', size: '64 KB', sha256: '72231746447317accddbde9ed60ec93a84180b35b634c87a83cf9e5ce4423927' },
          { name: 'vbmeta_system.img', size: '64 KB', sha256: 'f16b66341d8d7bc33f1df325cdfb556834819bf71ff5b9ff0f382cbe89e688dc' },
          { name: 'vbmeta_vendor.img', size: '64 KB', sha256: '2cb1e6fa488fbcbe671894513d0f58350f12ce2b93a1f90d231878563fa9dd27' },
          { name: 'EvolutionX-17.0-20261201-gale-12.4-Vanilla-Unofficial.zip.sha256sum', size: '124 Bytes', sha256: '268f7d766661055966afa9a80b8155e683e773f1f26a48a09140d382b34d752c' },
          { name: 'images.sha256sum', size: '395 Bytes', sha256: 'cd1c86d3d4fd7860deb9b2c4dee283373a5817c53ec52d190f49925e6a89afba' },
        ],
      },
      {
        tag: 'v12.4-beta.3', title: 'Evolution X 12.4 | Beta 3 | Vanilla', version: '12.4', label: 'Beta 3',
        channel: 'beta', variant: 'vanilla', published: '2026-11-30T17:51:00Z', buildDate: '2026-11-30',
        android: '17', kernel: 'Linux 4.19.325', spl: null, buildType: 'Unofficial',
        summary: 'Fixed camera preview and capture, video recording, Face Unlock, hardware video encoding and scrcpy mirroring. Full runtime testing was pending.',
      },
      {
        tag: 'v12.4-isp-test.3', title: 'Evolution X 12.4 | ISP Kernel Test 3', version: '12.4', label: 'ISP Kernel Test 3',
        channel: 'experimental', variant: 'vanilla', published: '2026-11-30T17:03:00Z',
        summary: 'Experimental MT6768 ISP compatibility fix for Beta 2. Restores legacy ISP synchronization and ABI while retaining both VCU fixes. Previous boot images included for rollback.',
      },
      {
        tag: 'v12.4-vcodec-test.2', title: 'Evolution X 12.4 | VCODEC Kernel Test 2', version: '12.4', label: 'VCODEC Kernel Test 2',
        channel: 'experimental', variant: 'vanilla', published: '2026-11-30T16:43:00Z',
        summary: 'Experimental VCU legacy ioctl compatibility patch for Beta 2. Retains the hardware video encoder fix. Previous test and original boot images included for rollback.',
      },
      {
        tag: 'v12.4-vcodec-test.1', title: 'Evolution X 12.4 | VCODEC Kernel Test 1', version: '12.4', label: 'VCODEC Kernel Test 1',
        channel: 'experimental', variant: 'vanilla', published: '2026-11-30T15:51:00Z',
        summary: 'Experimental kernel for Beta 2 only. Disabled VCODEC_LEGACY to investigate hardware video encoding issues. Not recommended for daily use.',
      },
      {
        tag: 'v12.4-beta.2', title: 'Evolution X 12.4 | Android 17 | Beta 2 | Vanilla', version: '12.4', label: 'Beta 2',
        channel: 'beta', variant: 'vanilla', published: '2026-11-30T13:55:00Z', buildDate: '2026-11-30',
        android: '17', kernel: 'Linux 4.19.325 Mayuri', spl: null, buildType: 'Unofficial',
        summary: 'SELinux fixes for camera sensor identification. Testing release — device validation was pending.',
      },
      {
        tag: 'v12.4-beta.1', title: 'Evolution X 12.4 | Android 17 | Beta 1 | Vanilla', version: '12.4', label: 'Beta 1',
        channel: 'beta', variant: 'vanilla', published: '2026-11-30T03:37:00Z', buildDate: null,
        android: '17', kernel: 'Linux 4.19.325 Mayuri', spl: '2026-11', buildType: 'Unofficial',
        summary: 'Initial Evolution X 17 bring-up for gale. Not recommended for daily use.',
      },
    ],
  },

  /* ----------------------------------------------------------- Infinity */
  {
    id: 'infinity-x',
    legacyId: 'infinity-stable',
    name: 'Project Infinity X',
    shortName: 'Infinity X',
    glyph: 'infinity',
    color: '#c4a0ff',
    repo: 'infinity_gale_releases',
    track: 'auto',
    tagline: 'Updated Infinity X experience with the December 2026 security patch and refreshed ROM sources.',
    guide: GUIDES.infinity,
    current: ['v4.3'],
    releases: [
      {
        tag: 'v4.3',
        title: 'Project Infinity X 4.3 | Android 17 | Release',
        version: '4.3',
        label: 'Release',
        channel: 'release',
        variant: 'vanilla',
        published: '2026-12-06T13:46:00Z',
        buildDate: '2026-12-06',
        android: '17',
        kernel: 'Linux 4.19.325 Mayuri',
        spl: '2026-12-01',
        buildType: 'Unofficial',
        status: 'Stable release',
        summary: 'December 2026 security patch and refreshed ROM sources. Device and kernel sources retained from 4.2.',
        changelog: [
          { title: 'ROM changelog (upstream)', items: [
            'December 2026 Android security patch',
            'Improved refresh rate management',
            'Improved idle power consumption',
            'Gaming compatibility improvements',
            'Updated Dialer with Material 3 Expressive design',
            'Refreshed Messaging app interface',
            'Redesigned OTA Updater',
            'Restored LHDC support on compatible devices',
            'Updated Weather interface and AQI support',
            'Improved background music playback',
            'Extended Monet color customization',
            'Additional gesture customization options',
            'Notification blur fixes',
            'App Lock improvements',
            'Three new screen-off animations',
          ], note: 'These are upstream ROM changes. Feature availability may vary by device.',
            link: { label: 'Upstream changelog', url: 'https://t.me/projectinfinityx/2050' } },
          { title: 'Device changelog', items: [
            'Updated to Project Infinity X 4.3',
            'Synced with the latest ROM sources at build time',
            'Retained device and kernel sources from version 4.2',
            'ZIP integrity and SHA256 verified',
          ] },
        ],
        working: [
          'Fingerprint', 'Face Unlock', 'NFC', 'VoLTE', 'Double Tap to Wake', 'Double Tap to Sleep',
          'GApps compatibility', 'Priestess Kernel + KernelSU compatibility confirmed',
        ],
        notes: [
          'Clean installation recommended.',
          'Back up your data before flashing.',
          'Vanilla build without preinstalled GApps or root.',
        ],
        knownIssues: [],
        knownIssuesNote: 'No known issues reported during testing.',
        credits: ['Project Infinity X', 'LineageOS', 'Mayuri-Chan', 'Chizuui'],
        assets: [
          { name: 'Project_Infinity-X-4.3-gale-06.12.2026-VANILLA-UNOFFICIAL.zip', size: '1.31 GB', sha256: 'd5162266d95c6d135ca2d70024686b3eebaa1348bf07e1edde4bf55e5ac6a30b' },
          { name: 'boot.img', size: '64 MB', sha256: 'cc143399022d4b0837c0fde8f91183d2bc2fcca5baf767729cdb8a37edf2a802' },
          { name: 'dtbo.img', size: '8 MB', sha256: '97756b1ebe903da5f1e087d02808254f9f482b7caabc989f281f391e28754d7c' },
          { name: 'SHA256SUMS', size: '278 Bytes', sha256: '488a6a2224236fcc63ad7e0936d143710c0ea090c471ac1dc2f3378857b11cf5' },
        ],
      },
      {
        tag: 'v4.2',
        title: 'Project Infinity X 4.2 | Android 17 | Release',
        version: '4.2', label: 'Release', channel: 'release', variant: 'vanilla',
        published: '2026-12-01T15:43:00Z', buildDate: '2026-12-01',
        android: '17', kernel: 'Linux 4.19.325 Mayuri', spl: '2026-11', buildType: 'Unofficial',
        summary: 'Initial public release with camera, hardware video codec, fingerprint, Face Unlock, VoLTE, DT2W and AOD working.',
        changelog: [
          { title: 'Device changelog', items: [
            'Initial public release',
            'Camera and video recording support',
            'Hardware video codec compatibility',
            'Working fingerprint and Face Unlock',
            'Working VoLTE',
            'Working DT2W and AOD',
          ] },
        ],
        notes: [
          'Clean installation recommended.',
          'Back up your data before flashing.',
          'Vanilla build without preinstalled GApps or root.',
          'GApps tested and working.',
          'KernelSU works with the compatible Priestess kernel used on Evolution X Android 17.',
          'Initial Setup Wizard is skipped automatically.',
        ],
        knownIssues: [],
        knownIssuesNote: 'None reported.',
        credits: ['Project Infinity X', 'LineageOS', 'Mayuri-Chan', 'Chizuui', '@Tai_n08 (special thanks)'],
        screenshots: 'https://t.me/whytezz_files/51?single',
        assets: [
          { name: 'Project_Infinity-X-4.2-gale-01.12.2026-VANILLA-UNOFFICIAL.zip', size: '1.31 GB', sha256: 'a104b7a8ab1e0a935e78d0089db475d60dc4fce068d1345619d986dab234d5a0' },
          { name: 'boot.img', size: '64 MB', sha256: '96bd918371db3f3ef2fec1e6e7b2fbebb43840b05870fe4ba1b3afcb93a6abc9' },
          { name: 'dtbo.img', size: '8 MB', sha256: '8f0c3f70e972935bda699861057d90984b060c3cd7bba4ebabc997f2f81f02e6' },
          { name: 'Project_Infinity-X-4.2-gale-01.12.2026-VANILLA-UNOFFICIAL.zip.sha256sum', size: '128 Bytes', sha256: '904c5d39c11d9bd10b7a96d4fce138498ca2aa1b4aca7d505c08289c55fd1a59' },
          { name: 'images.sha256sum', size: '150 Bytes', sha256: '094d32c3018ee62275d80603e302b362f24058ebe60503f9894135aeb7bfaf9c' },
        ],
      },
      {
        tag: 'v4.2-beta.1', title: 'Project Infinity X 4.2 | Android 17 | Beta 1', version: '4.2', label: 'Beta 1',
        channel: 'beta', variant: 'vanilla', published: '2026-12-01T14:21:00Z',
        android: '17', kernel: 'Linux 4.19.325 Mayuri', spl: '2026-11', buildType: 'Unofficial',
        summary: 'Initial beta build with camera ISP and hardware video codec compatibility patches. Device testing was pending.',
      },
    ],
  },

  /* ------------------------------------------------------------- crDroid */
  {
    id: 'crdroid',
    legacyId: 'crdroid',
    name: 'crDroid',
    glyph: 'crdroid',
    color: '#6fd0ff',
    repo: 'crdroid_gale_releases',
    track: 'auto',
    tagline: 'Custom Android experience · tested Android 17 release.',
    guide: null,
    current: ['v13.2'],
    releases: [
      {
        "tag": "v13.2",
        "title": "crDroid 13.2 | Android 17 | Release",
        "version": "13.2",
        "label": "Release",
        "channel": "release",
        "variant": "vanilla",
        "published": "2026-12-09T16:05:37Z",
        "buildDate": "2026-12-09",
        "android": "17",
        "kernel": "Linux 4.19.325 Mayuri",
        "spl": "2026-12",
        "buildType": "Unofficial",
        "summary": "Tested Android 17 release with working biometrics, VoLTE and customized system updater.",
        "changelog": [
          {
            "title": "Device changelog",
            "items": [
              "Updated to crDroid 13.2.",
              "December 2026 security patch.",
              "Custom maintainer information in Settings.",
              "Customized system updater with Telegram integration.",
              "Local ZIP update support."
            ]
          }
        ],
        "working": [
          "Fingerprint and Face Unlock",
          "NFC and VoLTE",
          "Wi-Fi and Bluetooth",
          "Camera",
          "DT2W and DT2S",
          "Screenshot saving",
          "SELinux Enforcing"
        ],
        "compatibility": [
          "GApps tested and working.",
          "KernelSU tested and working."
        ],
        "notes": [
          "Vanilla build without preinstalled GApps or root.",
          "Disable background blur if you experience UI lag.",
          "Clean installation recommended.",
          "Back up your data before flashing.",
          "Do not relock the bootloader.",
          "Signed with AOSP test keys."
        ],
        "knownIssues": [],
        "knownIssuesNote": "None reported during testing.",
        "credits": [
          "crDroid Team",
          "LineageOS Team",
          "Mayuri-Chan",
          "Chizuui"
        ],
        "screenshots": "https://t.me/whytezz_files/58",
        "assets": [
          {
            "name": "boot.img",
            "size": "64.00 MB",
            "sha256": "67bfc8105a41a05154d31349ca77f865686939679bd6b23d67ad57c0f41c5bb0"
          },
          {
            "name": "crdroid132-source-backup.tar.gz",
            "size": "43.65 MB",
            "sha256": "695c4de1c2bfab3bb63b4c3b9da0960bf2c8e609f728b8919622fdae05867cc7"
          },
          {
            "name": "crDroidAndroid-17.0-20261209-gale-v13.2.zip",
            "size": "1.22 GB",
            "sha256": "1d2d2baff39e33bfc8618ff360493dab8cd25ffb339ebd4b2c2a9fbaeb5345e9"
          },
          {
            "name": "dtbo.img",
            "size": "8.00 MB",
            "sha256": "e36946767c49649c05e3c9c23aa1b6c03f2c55a0af7c159bd06d0e8ac3f66b5c"
          },
          {
            "name": "SHA256SUMS.txt",
            "size": "505 Bytes",
            "sha256": "fb1a367029bd47cc534abcb48229f0dacdfe7548fdc37e99bb426e7b3f11817a"
          },
          {
            "name": "vbmeta.img",
            "size": "64.00 KB",
            "sha256": "bab4946f7c9d18870926b0dfa63848b95aebfed188ee2dee7449745ac5d3f3ff"
          },
          {
            "name": "vbmeta_system.img",
            "size": "64.00 KB",
            "sha256": "ca9371d5a8fbd4661f16f191e121c0cd4e0ae1f7f5d3416e0982fc6c10004c9d"
          },
          {
            "name": "vbmeta_vendor.img",
            "size": "64.00 KB",
            "sha256": "c0b0abe126e9f44e6f9830c4d7b7c6f6cb37c487d00800a4f4e5a32188cab21e"
          }
        ]
      },
      {
        tag: 'telegram-13',
        title: 'crDroid 13 | Android 17',
        version: '13',
        label: 'Release',
        channel: 'release',
        variant: null,
        published: null,
        android: '17',
        kernel: null,
        spl: null,
        buildType: null,
        source: 'telegram',
        summary: 'Distributed through the Whytezz files channel on Telegram. See the original Telegram post for details.',
        external: [
          { kind: 'rom', label: 'Download via Telegram', host: 'Telegram', url: 'https://t.me/whytezz_files/36?single' },
        ],
        screenshots: 'https://t.me/whytezz_files/30?single',
        assets: [],
      },
    ],
  },

  /* ------------------------------------------------------------ RisingOS */
  {
    id: 'risingos',
    legacyId: 'rising',
    name: 'RisingOS',
    glyph: 'rising',
    color: '#8ee6ba',
    repo: 'rising_gale_releases',
    track: 'auto',
    tagline: 'Initial community build · boot and hardware untested.',
    guide: null,
    current: ['v9-beta.1'],
    releases: [
      {
        tag: 'v9-beta.1',
        title: 'RisingOS 9 — Public Beta 1',
        version: '9',
        codename: 'Eleftheria',
        label: 'Public Beta 1',
        channel: 'beta',
        variant: 'vanilla',
        published: '2026-12-05T20:02:00Z',
        buildDate: '2026-12-05',
        android: '17',
        kernel: 'Linux 4.19.325-cip133-st17-Mayuri',
        spl: null,
        buildType: 'Community',
        status: 'Boot and hardware not tested yet',
        summary: 'Initial unofficial build for Redmi 13C / POCO C65. The release notes list the device as gale.',
        statusList: [
          { ok: true, text: 'Compilation completed successfully' },
          { ok: true, text: 'ZIP integrity and SHA256 verified' },
          { ok: false, text: 'Boot and hardware functionality not tested yet' },
        ],
        warnings: [
          'This is an initial experimental beta.',
          'Back up your data before flashing.',
          'An unlocked bootloader is required.',
          'Do not relock the bootloader.',
        ],
        credits: ['RisingOS Team', ...CORE_CREDITS],
        assets: [
          { name: 'RisingOS-9-261205-1925-VANILLA-COMMUNITY-gale-ota.zip', size: '1.55 GB', sha256: '3336e4be3aa5269cb8f66b0480979cd759ef5964f12e72903cc4180ac55eaffa' },
          { name: 'boot.img', size: '64 MB', sha256: '9fb1f99888f88986c45a2214447426edc2cf9d958316af06d70ce9098c8bec29' },
          { name: 'dtbo.img', size: '8 MB', sha256: 'e66617ad2f9a34cbb6c2005a2fd2da847032688fa2d2c48e1bcda7d8eb2e5a20' },
          { name: 'SHA256SUMS', size: '270 Bytes', sha256: 'fcd3538d5c612b879f3a9c74d6918381a5292e2224d8dced12ab6d15ba31f0ec' },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------ DerpFest */
  {
    id: 'derpfest',
    legacyId: 'derpfest',
    name: 'DerpFest',
    glyph: 'derp',
    color: '#ff9db5',
    repo: 'derpfest_gale_releases',
    track: 'auto',
    tagline: 'Feature-rich Android with Vanilla and integrated Google Apps editions.',
    guide: null,
    current: ['v17-beta.1', 'v17-gapps-beta.1'],
    releases: [
      {
        tag: 'v17-beta.1',
        title: 'DerpFest 17 | Android 17 | Public Beta 1',
        version: '17',
        label: 'Public Beta 1',
        channel: 'beta',
        variant: 'vanilla',
        published: '2026-12-04T11:02:00Z',
        buildDate: '2026-12-04',
        android: '17',
        kernel: 'Linux 4.19.325',
        spl: null,
        buildType: 'Unofficial',
        status: 'Vanilla boot confirmed by a tester',
        summary: 'Initial unofficial Vanilla build for Redmi 13C / POCO C65.',
        statusList: [
          { ok: true, text: 'Compilation completed successfully' },
          { ok: true, text: 'ZIP integrity and SHA256 verified' },
          { ok: true, text: 'Native Face Unlock configured' },
          { ok: true, text: 'Vanilla boot confirmed by a tester (maintainer update, Dec 2026)' },
        ],
        knownIssues: ['Minor UI lag reported.'],
        warnings: [
          'This is an initial experimental beta.',
          'Back up your data before flashing.',
          'An unlocked bootloader is required.',
          'Do not relock the bootloader.',
          'Use matching boot and DTBO images.',
        ],
        credits: ['DerpFest Team', ...CORE_CREDITS],
        assets: [
          { name: 'DerpFest-v17-20261204-gale-UNOFFICIAL-Beta.zip', size: '1.45 GB', sha256: 'f8c2c1f7db25eee26586da5e3b9096223c710de1e95b689bdc4fb38997e62f2e' },
          { name: 'boot.img', size: '64 MB', sha256: '47a491a46d6b8411f00b28bbfbd9a8879372dc18069c8164761692677f19bf42' },
          { name: 'dtbo.img', size: '8 MB', sha256: 'b72266d2c248cade94c6b324ff7d5adb15937048f784107c05c0b4e903a3ff5f' },
          { name: 'SHA256SUMS', size: '263 Bytes', sha256: 'e0fab2b21ec44b3d46251e0b766227439fa4a996cee18f6d91845dda268115d4' },
        ],
      },
      {
        tag: 'v17-gapps-beta.1',
        title: 'DerpFest 17 | Android 17 | GApps Beta 1',
        version: '17',
        label: 'GApps Beta 1',
        channel: 'beta',
        variant: 'gapps',
        published: '2026-12-05T05:51:00Z',
        buildDate: '2026-12-05',
        android: '17',
        kernel: 'Linux 4.19.325',
        spl: null,
        buildType: 'Unofficial',
        status: 'Device testing pending',
        summary: 'GApps edition with built-in Google Apps, Play Store and Google Setup Wizard. The ROM ZIP is hosted on Google Drive.',
        features: ['Built-in Google Apps', 'Google Play Store', 'Google Setup Wizard', 'Native Face Unlock configured'],
        statusList: [
          { ok: true, text: 'Build completed successfully' },
          { ok: true, text: 'ZIP integrity and SHA256 verified' },
          { ok: true, text: 'Google Drive upload verified' },
          { ok: false, text: 'Device testing pending' },
        ],
        warnings: [
          'Clean installation recommended',
          'Do not flash additional GApps',
          'Back up your data before flashing',
          'Do not relock the bootloader',
        ],
        credits: ['DerpFest Team', ...CORE_CREDITS],
        external: [
          { kind: 'rom', label: 'Download GApps edition', host: 'Google Drive', size: '2.64 GB', url: 'https://drive.google.com/open?id=1iXyIWKcy9YveQqCzqn1XMAg2v-IoFYrd', note: 'Google Drive — ROM and installation files' },
        ],
        assets: [
          { name: 'boot.img', size: '64 MB', sha256: 'c8c35d452f4f851d9e671a466ceb87e3bdbb10aee0d4cdfefc6a885cec46efb3' },
          { name: 'dtbo.img', size: '8 MB', sha256: 'e706a17be4c0da4ad5ae496488a4a823b10e74ac9fe1e07659c7f6b9b09f3d6d' },
          { name: 'SHA256SUMS', size: '269 Bytes', sha256: 'a8f6efe5ab3bf3b297b318b7f544c7a533c949c334796884fed0c0199ff6cdc4' },
        ],
      },
    ],
  },

  /* ----------------------------------------------------------- VoltageOS */
  {
    id: 'voltageos',
    legacyId: 'voltage',
    name: 'VoltageOS',
    glyph: 'voltage',
    color: '#f4a1e9',
    repo: 'voltage_gale_releases',
    track: 'auto',
    tagline: 'Native Face Unlock, VoLTE and enforcing SELinux tested.',
    guide: GUIDES.voltage,
    current: ['v6.4-beta.1'],
    releases: [
      {
        tag: 'v6.4-beta.1',
        title: 'VoltageOS 6.4 | Android 17 | Public Beta 1',
        version: '6.4',
        label: 'Public Beta 1',
        channel: 'beta',
        variant: 'vanilla',
        published: '2026-12-04T02:34:00Z',
        buildDate: '2026-12-03',
        android: '17',
        kernel: 'Linux 4.19.325',
        spl: '2026-11',
        buildType: 'Unofficial',
        status: 'Public beta · core hardware tested',
        summary: 'Unofficial Android 17 build for Redmi 13C / POCO C65. Signed OTA package.',
        working: [
          'System boot and reboot', 'SELinux Enforcing', 'Camera (photo and video)', 'Face Unlock', 'Fingerprint',
          'VoLTE / IMS', 'Calls and mobile data', 'Wi-Fi and Bluetooth', 'scrcpy',
        ],
        compatibility: ['GApps', 'Priestess Kernel', 'KernelSU / BakaSU'],
        untested: ['NFC', 'Double Tap to Wake (DT2W)'],
        knownIssues: [
          'Always-On Display (AOD) is unavailable.',
          'AppOpHistoricalRegistry warning was observed after installing GApps and Priestess Kernel. It disappeared after reboot. No functional impact was observed. The root cause remains unconfirmed.',
        ],
        notes: ['Root and GApps are not included in the ROM.'],
        links: [
          { label: 'Priestess Kernel (optional root)', url: 'https://sfl.gl/25iEx' },
          { label: 'BakaSU Manager', url: 'https://t.me/BakaSU_Grp/5/310633' },
        ],
        credits: ['VoltageOS Team', ...CORE_CREDITS],
        assets: [
          { name: 'voltage-6.4-gale-20261203-2323-UNOFFICIAL.zip', size: '1.17 GB', sha256: 'a5abcf539bd309c758d0a7806d1a87ef48a18797de0031daac2d082619337c63' },
          { name: 'boot.img', size: '64 MB', sha256: '2e535c21dd9b106b8f5b6ff2e95346f94240cfe474a388228f69ae01905d36fd' },
          { name: 'dtbo.img', size: '8 MB', sha256: '621164df5a27beac1f5b80d472a0d4b776e3b4755f40fe42a2cf5a85721f6074' },
          { name: 'SHA256SUMS', size: '262 Bytes', sha256: 'b79a1e6868b17595ce94f3423071f421ee0867e768b1e4809d3c4c810de46c3d' },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------- SuperiorOS */
  {
    id: 'superioros',
    legacyId: 'superior',
    name: 'SuperiorOS',
    glyph: 'superior',
    color: '#ffbd82',
    repo: 'superior_gale_releases',
    track: 'auto',
    tagline: 'Customization and simplicity. Development is currently paused.',
    guide: null,
    current: ['v17.0-beta.1'],
    releases: [
      {
        tag: 'v17.0-beta.1',
        title: 'SuperiorOS 17.0 | Android 17 | Beta 1',
        version: '17.0',
        label: 'Beta 1',
        channel: 'beta',
        variant: 'vanilla',
        published: '2026-12-02T15:23:00Z',
        buildDate: '2026-12-02',
        android: '17',
        kernel: 'Mayuri 4.19.325',
        spl: null,
        buildType: 'Community',
        status: 'Built and boot-tested',
        summary: 'SuperiorOS 17.0 COMMUNITY Vanilla for gale/gust. Successfully built and boot-tested.',
        knownIssues: ['VoLTE does not work.', 'Face Unlock is unavailable.'],
        notes: [
          'No preinstalled GApps or root.',
          'Other features have not been exhaustively tested.',
          'Development is currently paused. This build remains publicly available for testing and further community development.',
        ],
        credits: ['SuperiorOS', 'LineageOS', 'Mayuri-Chan', 'Chizuui', 'Mixilver', 'dewil-dev'],
        assets: [
          { name: 'SuperiorOS-17.0-20261202-gale-COMMUNITY-VANILLA.zip', size: '1.07 GB', sha256: '7b1623c52724c78c0b82e2bae603303d7b66e18bd5f1acb7fc2b4840704b2abb' },
          { name: 'boot.img', size: '64 MB', sha256: 'f558873d50a643b3b3bd3b7f49678959f7654bd97c33a04c172d9d32c2e0937b' },
          { name: 'dtbo.img', size: '8 MB', sha256: 'f0d307f509b2ec3bb2ee7d10a6a90ced8d3fb42ee3c5f383f5af6856247073a7' },
          { name: 'SHA256SUMS', size: '268 Bytes', sha256: '5887eb965df3c4e1314cc0c2a57636402a349de364c47b7da5832c532ad4bc7c' },
        ],
      },
    ],
  },

  /* ----------------------------------------------------------- LineageOS */
  {
    id: 'lineageos',
    legacyId: 'lineage',
    name: 'LineageOS',
    glyph: 'lineage',
    color: '#67e1d2',
    repo: 'lineage_gale_releases',
    track: 'auto',
    tagline: 'Clean Android · public beta.',
    guide: GUIDES.lineage,
    current: ['v24.0-beta.1'],
    releases: [
      {
        tag: 'v24.0-beta.1',
        title: 'LineageOS 24.0 | Android 17 | Beta 1',
        version: '24.0',
        label: 'Beta 1',
        channel: 'beta',
        variant: 'vanilla',
        published: '2026-12-02T09:38:00Z',
        buildDate: '2026-12-02',
        android: '17',
        kernel: 'Mayuri 4.19.325',
        spl: '2026-11',
        buildType: 'Unofficial',
        status: 'Device testing pending',
        summary: 'Initial unofficial Vanilla build for gale/gust. Android 17, November 2026 security patch, Mayuri 4.19.325 kernel. Device testing pending.',
        assets: [
          { name: 'lineage-24.0-20261202-UNOFFICIAL-gale.zip', size: '1.06 GB', sha256: '00d92f01aee883b035aeaaec5ad9c86685be5e5ab70e300e822e4896148b29d1' },
          { name: 'boot.img', size: '64 MB', sha256: 'baa670e5641bcccc1c6deb354054a4cb62ff7a8dc421cac718155c04a5d70861' },
          { name: 'dtbo.img', size: '8 MB', sha256: '716537d02b12a595d834572945c0ca5b0c5e8ff0c89dd48b6667dfd9035dd644' },
          { name: 'lineage-24.0-20261202-UNOFFICIAL-gale.zip.sha256sum', size: '108 Bytes', sha256: '620058c3b35b7aa6b508673e0d032530fbab69ef02f0630930ee0f3d95f1c6b4' },
          { name: 'images.sha256sum', size: '150 Bytes', sha256: 'cc46e6e93fccbdaee7ffa596471eeabc570e2ba6e959e0a705a6fedbe0995add' },
        ],
      },
    ],
  },
];

/* Projects without public builds. */
export const ROADMAP = [
  { name: 'AxionOS', glyph: 'axion', color: '#9fb4c8', status: 'Paused', text: 'Waiting for upstream fixes.' },
  { name: 'SuperiorOS', glyph: 'superior', color: '#ffbd82', status: 'Paused', text: 'Development paused. Beta 1 remains available for testing and community development.', romId: 'superioros' },
];

/* People credited in the release notes. Roles are only stated where the notes state them. */
export const CREDITS = {
  maintainer: {
    name: 'dewil-dev',
    bio: 'I build and maintain custom Android ROMs for Redmi 13C and POCO C65.',
    avatar: 'https://github.com/dewil-dev.png?size=160',
    github: 'https://github.com/dewil-dev',
    telegram: 'https://t.me/identify_lab',
  },
  contributors: [
    { name: 'Mixilver', role: 'Testing and debugging assistance', url: 'https://github.com/Mixilver' },
    { name: 'hannahthecutie', role: 'Contributor · Evolution X 12.4', url: 'https://github.com/hannahthecutie' },
    { name: 'Tai_n08', role: 'Special thanks · Infinity X, Evolution X' },
  ],
  upstream: ['LineageOS Team', 'Mayuri-Chan', 'Chizuui', 'Evolution X Team', 'Project Infinity X', 'crDroid', 'RisingOS Team', 'DerpFest Team', 'VoltageOS Team', 'SuperiorOS'],
};
