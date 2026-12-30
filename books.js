/* Bookshelf */
(() => {
  const VIZ = 'VIZ Media', PLUS = n => ['MANGA Plus', `https://mangaplus.shueisha.co.jp/titles/${n}`];
  // size, spine, google preview
  const MANGA = b => ({ size: [19, 12.7, 1.8], manga: true, ...b }), TOON = b => ({ size: [19.8, 13.8, 2.1], ...b });
  const SHELVES = [ // last book on a shelf shows its front
    [
      { id: 'hungry-tide', side: true, back: true, title: 'The Hungry Tide', author: 'Amitav Ghosh', year: 2004, size: [20.3, 13.3, 2.1], spine: ['#2b2422', '#d9c64a', 'serif'],
        google: '9780618711666', link: ['Mariner Books', 'https://www.harpercollins.com/products/the-hungry-tide-amitav-ghosh'],
        notes: [] },
      { id: 'americanah', side: true, back: true, title: 'Americanah', author: 'Chimamanda Ngozi Adichie', year: 2013, size: [20.3, 13.2, 2.5], spine: ['#f1efe9', '#1d2b26', 'serif'],
        google: '9780307962126', link: ['Penguin Random House', 'https://www.penguinrandomhouse.com/books/isbn/9780307455925'],
        notes: [] },
      { id: 'blame', side: true, back: true, title: 'BLAME!', author: 'Tsutomu Nihei', year: 1997, end: 2003, size: [20.8, 14.8, 2.9], spine: ['#f4f4f2', '#0b0b0b', 'heavy'], art: [0.3, 0.2, 0.36], manga: true,
        plates: 4, free: ['Kodansha', 'https://kodansha.us/series/blame/#free-preview', 'preview'], link: ['Kodansha', 'https://kodansha.us/series/blame/'],
        notes: [] },
      { id: 'orientalism', back: true, side: true, title: 'Orientalism', author: 'Edward W. Said', year: 1978, size: [20.3, 13, 1.1], spine: ['#16171c', '#e8a13a', 'serif'],
        link: ['Vintage', 'https://www.penguinrandomhouse.com/books/159783/orientalism-by-edward-w-said/'],
        notes: [] },
      { id: 'privilege', back: true, side: true, title: 'Privilege', author: 'Shamus Rahman Khan', year: 2011, size: [20.4, 13.3, 1.1], spine: ['#f1efea', '#b5332e', 'serif'],
        link: ['Princeton University Press', 'https://press.princeton.edu/books/paperback/9780691156231/privilege'],
        notes: [] },
      { id: 'myth', back: true, side: true, title: 'The Myth of American Idealism', author: 'Noam Chomsky & Nathan J. Robinson', year: 2024, size: [19.6, 13, 1.6], spine: ['#d8262c', '#ffffff', 'heavy'],
        link: ['Penguin Press', 'https://www.penguinrandomhouse.com/books/738224/the-myth-of-american-idealism-by-noam-chomsky-and-nathan-j-robinson/'],
        notes: [] },
      { id: 'three-body', side: true, back: true, title: 'The Three-Body Problem', author: 'Cixin Liu', year: 2008, size: [20.8, 13.7, 2.8], spine: ['#2fd32b', '#ffffff', 'heavy'],
        google: '9780765377067', link: ['Tor Books', 'https://us.macmillan.com/books/9780765382030/thethreebodyproblem'],
        notes: [] },
      { id: 'tdh', side: true, back: true, title: 'Three Days of Happiness', author: 'Sugaru Miaki', year: 2013, size: [20.9, 14.6, 1.1], spine: ['#3f8fc4', '#ffffff', 'serif'], art: [0.3, 0.05, 0.4], link: ['Yen Press', 'https://yenpress.com/titles/9781975314217-three-days-of-happiness'],
        notes: [] },
      { id: 'small-place', side: true, back: true, title: 'A Small Place', author: 'Jamaica Kincaid', year: 1988, size: [18.4, 12.2, 1], spine: ['#eeedcb', '#7d1f1d', 'serif'],
        google: '9780374527075', link: ['Farrar, Straus and Giroux', 'https://us.macmillan.com/books/9780374527075/asmallplace'],
        notes: [] },
    ],
    [
      { id: 'haunted-peak', side: true, back: true, size: [19, 12.7, 1.9], title: 'Haunted Peak', author: 'Ryo Minenami', year: 2026, end: 'ongoing', spine: ['#7c0f3c', '#f3e9d8', 'serif'], art: [0.4, 0.14, 0.36], free: PLUS(100728), link: ['Shueisha', 'https://mangaplus.shueisha.co.jp/titles/100728'],
        notes: [] },
      { id: 'ichi', side: true, size: [19, 12.7, 1.5], back: true, title: 'Ichi the Witch', author: 'Osamu Nishi & Shiro Usazaki', year: 2024, end: 'ongoing', spine: ['#b3161c', '#ffd23e', 'heavy'], art: [0.3, 0.38, 0.4], free: PLUS(100348), link: [VIZ, 'https://www.viz.com/ichi-the-witch'],
        notes: [] },
      { id: 'spy-family', side: true, size: [19, 12.7, 1.2], back: true, title: 'Spy x Family', author: 'Tatsuya Endo', year: 2019, end: 'ongoing', spine: ['#79a7a3', '#101414', 'heavy'], art: [0.44, 0.13, 0.32], free: PLUS(100056), link: [VIZ, 'https://www.viz.com/spy-x-family'],
        notes: [] },
      { id: 'graykeith', title: 'Graykeith: Translator Daemonica', author: 'Natsuki Hokami', year: 2026, end: 'ongoing', spine: ['#1d2a55', '#e9c766', 'serif'], art: [0.28, 0.3, 0.4], free: PLUS(100822), link: [VIZ, 'https://www.viz.com/shonenjump/chapters/graykeith-translator-daemonica'],
        notes: [] },
      { id: 'ruri', side: true, back: true, size: [19, 12.7, 1.7], title: 'RuriDragon', author: 'Masaoki Shindo', year: 2022, end: 'ongoing', spine: ['#f6f5f7', '#e0207c', 'heavy'], art: [0.3, 0.14, 0.4], google: '9781974753130', free: PLUS(100196), link: [VIZ, 'https://www.viz.com/ruridragon'],
        notes: [] },
      { id: 'bug-ego', side: true, back: true, size: [19, 12.7, 1.5], title: 'Bug Ego', author: 'ONE & Kiyoto Shitara', year: 2023, end: 'ongoing', spine: ['#0c4a50', '#d8e05a', 'heavy'], art: [0.05, 0.27, 0.42], free: PLUS(100394), link: [VIZ, 'https://www.viz.com/bug-ego'],
        notes: [] },
      { id: 'mha', side: true, size: [19, 12.7, 1.5], back: true, title: 'My Hero Academia', author: 'Kohei Horikoshi', year: 2014, end: 2024, spine: ['#f3cf1d', '#c4161c', 'heavy'], art: [0.5, 0.25, 0.42], free: PLUS(100017), link: [VIZ, 'https://www.viz.com/my-hero-academia'],
        notes: [] },
      { id: 'aot', back: true, side: true, size: [19, 12.7, 1.7], title: 'Attack on Titan', author: 'Hajime Isayama', year: 2009, end: 2021, spine: ['#2b2f33', '#e9e4da', 'serif'], art: [0.3, 0.25, 0.5], link: ['Kodansha', 'https://www.penguinrandomhouse.com/books/isbn/9781612620244'],
        notes: [] },
      { id: 'haikyuu', side: true, back: true, size: [19, 12.7, 1.5], title: 'Haikyu!!', author: 'Haruichi Furudate', year: 2012, end: 2020, spine: ['#f7f5f1', '#ef7d1a', 'heavy'], art: [0.38, 0.12, 0.36], free: PLUS(100014), link: [VIZ, 'https://www.viz.com/haikyu'],
        notes: [] },
      { id: 'vigilantes', side: true, size: [19, 12.7, 1.8], back: true, title: 'My Hero Academia: Vigilantes', author: 'Hideyuki Furuhashi & Betten Court', year: 2016, end: 2022, spine: ['#5b2a72', '#f0b429', 'heavy'], art: [0.28, 0.3, 0.42], free: PLUS(200035), link: [VIZ, 'https://www.viz.com/shonenjump/chapters/my-hero-academia-vigilantes'],
        notes: [] },
      { id: 'horimiya', side: true, back: true, size: [19, 12.7, 1.2], title: 'Horimiya', author: 'HERO & Daisuke Hagiwara', year: 2011, end: 2021, spine: ['#fbf9fa', '#d63f7c', 'serif'], art: [0.52, 0.12, 0.36], link: ['Yen Press', 'https://yenpress.com/series/horimiya'],
        notes: [] },
      { id: 'naruto', side: true, back: true, size: [19, 12.7, 1.3], title: 'Naruto', author: 'Masashi Kishimoto', year: 1999, end: 2014, spine: ['#f08a1c', '#1b2f7d', 'heavy'], art: [0.4, 0.18, 0.36], free: PLUS(100018), link: [VIZ, 'https://www.viz.com/naruto'],
        notes: [] },
      { id: 'dragon-ball', side: true, back: true, size: [19, 12.7, 3], title: 'Dragon Ball', author: 'Akira Toriyama', year: 1984, end: 1995, spine: ['#c8171e', '#ffd21f', 'heavy'], art: [0.34, 0.36, 0.34], free: PLUS(100011), link: [VIZ, 'https://www.viz.com/dragon-ball'],
        notes: [] },
      { id: 'opm', side: true, back: true, size: [19, 12.7, 1.7], title: 'One-Punch Man', author: 'ONE & Yusuke Murata', year: 2012, end: 'ongoing', spine: ['#c9a531', '#141414', 'heavy'], art: [0.4, 0.14, 0.36], link: [VIZ, 'https://www.viz.com/one-punch-man'],
        notes: [] },
      { id: 'death-note', side: true, back: true, size: [19, 12.7, 1.6], title: 'Death Note', author: 'Tsugumi Ohba & Takeshi Obata', year: 2003, end: 2006, spine: ['#0c0c0e', '#e8e6ea', 'serif'], art: [0.4, 0.24, 0.32], free: PLUS(100008), link: [VIZ, 'https://www.viz.com/death-note'],
        notes: [] },
      { id: 'chainsaw-man', side: true, size: [19, 12.7, 1.7], back: true, title: 'Chainsaw Man', author: 'Tatsuki Fujimoto', year: 2018, end: 2026, spine: ['#e2571d', '#f4e93a', 'heavy'], art: [0.3, 0.3, 0.42], free: PLUS(100037), link: [VIZ, 'https://www.viz.com/chainsaw-man'],
        notes: [] },
      { id: 'demon-slayer', back: true, side: true, size: [19, 12.7, 1.7], title: 'Demon Slayer', author: 'Koyoharu Gotouge', year: 2016, end: 2020, spine: ['#14120f', '#f0a32a', 'heavy'], art: [0.46, 0.2, 0.4], free: PLUS(100009), link: [VIZ, 'https://www.viz.com/demon-slayer-kimetsu-no-yaiba'],
        notes: [] },
      { id: 'oshi', back: true, side: true, size: [19, 12.7, 2], title: 'Oshi no Ko', author: 'Aka Akasaka & Mengo Yokoyari', year: 2020, end: 2024, spine: ['#f4f2f3', '#d93a8a', 'heavy'], art: [0.3, 0.2, 0.4], link: ['Yen Press', 'https://yenpress.com/series/oshi-no-ko'],
        notes: [] },
      { id: 'jjk-modulo', back: true, side: true, size: [19, 12.7, 1.3], title: 'Jujutsu Kaisen Modulo', author: 'Gege Akutami & Yuji Iwasaki', year: 2025, end: 2026, spine: ['#f2f3f5', '#1c4fa0', 'heavy'], art: [0.3, 0.3, 0.4], link: [VIZ, 'https://www.viz.com/shonenjump/chapters/jujutsu-kaisen-modulo'],
        notes: [] },
      { id: 'kimi', back: true, side: true, size: [19, 12.7, 1.7], title: 'Kimi ni Todoke', author: 'Karuho Shiina', year: 2006, end: 2017, spine: ['#f6f4f2', '#d8344a', 'serif'], art: [0.3, 0.2, 0.4], link: [VIZ, 'https://www.viz.com/kimi-ni-todoke-from-me-to-you'],
        notes: [] },
      { id: 'isekai', side: true, size: [19, 12.7, 1.5], title: 'No Longer Allowed in Another World', author: 'Hiroshi Noda & Takahiro Wakamatsu', year: 2019, end: 'ongoing', spine: ['#f4f3f0', '#d42a2a', 'heavy'], art: [0.3, 0.3, 0.4], link: ['Seven Seas', 'https://sevenseasentertainment.com/series/no-longer-allowed-in-another-world/'],
        notes: [] },
      { id: 'highserk', back: true, side: true, size: [18.2, 12.8, 1.7], title: 'Highserk Senki', author: 'Torutonen', year: 2022, end: 'ongoing', spine: ['#101014', '#e9e4dc', 'serif'], art: [0.3, 0.3, 0.4], free: ['Nico Nico Manga', 'https://manga.nicovideo.jp/comic/58990'], link: ['Kodansha', 'https://manga.nicovideo.jp/comic/58990'],
        notes: [] },
      { id: 'boruto', back: true, side: true, size: [19, 12.7, 1], title: 'Boruto: Two Blue Vortex', author: 'Masashi Kishimoto & Mikio Ikemoto', year: 2023, end: 'ongoing', spine: ['#f6f7f8', '#12a5dc', 'heavy'], art: [0.3, 0.3, 0.4], link: [VIZ, 'https://www.viz.com/shonenjump/chapters/boruto-two-blue-vortex'],
        notes: [] },
      { id: 'zom', back: true, side: true, size: [19, 12.7, 1.2], title: 'Zom 100: Bucket List of the Dead', author: 'Haro Aso & Kotaro Takata', year: 2018, end: 'ongoing', spine: ['#ff3fa4', '#ffffff', 'heavy'], art: [0.3, 0.3, 0.4], link: [VIZ, 'https://www.viz.com/zom-100'],
        notes: [] },
      { id: 'beethoven', back: true, side: true, size: [19, 12.7, 1.3], title: 'Star of Beethoven', author: 'Morihiro Hayashi', year: 2025, spine: ['#17171b', '#d62b2b', 'serif'], art: [0.3, 0.3, 0.4], link: [VIZ, 'https://www.viz.com/shonenjump/chapters/star-of-beethoven'],
        notes: [] },
      { id: 'kagurabachi', side: true, size: [19, 12.7, 1.5], back: true, title: 'Kagurabachi', author: 'Takeru Hokazono', year: 2023, end: 'ongoing', spine: ['#0f0d0d', '#f2efe8', 'heavy'], art: [0.42, 0.3, 0.3], free: PLUS(100274), link: [VIZ, 'https://www.viz.com/kagurabachi'],
        notes: [] },
    ].map(MANGA),
    [
      { id: 'cote', back: true, side: true, title: 'Classroom of the Elite', author: 'Syougo Kinugasa', year: 2015, end: 'ongoing', size: [18, 12.7, 2.7], spine: ['#f4f4f6', '#b01e2e', 'heavy'],
        link: ['Seven Seas', 'https://sevenseasentertainment.com/series/classroom-of-the-elite-light-novel/'],
        notes: [] },
      ...[
        { id: 'watf', side: true, back: true, size: [19.8, 13.8, 1], title: 'The World After the Fall', author: 'singNsong', year: 2022, end: 'ongoing', spine: ['#31456b', '#eef2f8', 'serif'], free: ['WEBTOON', 'https://www.webtoons.com/en/action/the-world-after-the-fall/list?title_no=4011'], link: ['Yen Press', 'https://yenpress.com/series/the-world-after-the-fall'],
          notes: [] },
        { id: 'orv', back: true, side: true, size: [19.8, 13.8, 1.3], title: 'Omniscient Reader’s Viewpoint', author: 'singNsong', year: 2018, end: 2020, spine: ['#101012', '#cfd0d6', 'serif'], google: '9798400903533', link: ['Yen Press', 'https://yenpress.com/series/omniscient-reader-s-viewpoint-novel'],
          notes: [] },
        { id: 'true-beauty', side: true, back: true, size: [19.8, 13.8, 1.7], title: 'True Beauty', author: 'Yaongyi', year: 2018, end: 2023, spine: ['#d98f82', '#4a1626', 'serif'], art: [0.32, 0.22, 0.4], link: ['WEBTOON', 'https://www.webtoons.com/en/drama/truebeauty/list?title_no=1436'],
          notes: [] },
        { id: 'return-player', title: 'Return to Player', author: 'UMKY & SEHON', year: 2020, end: 2025, spine: ['#141c4a', '#9fc0ff', 'heavy'], art: [0.36, 0.25, 0.36], link: ['WEBTOON', 'https://www.webtoons.com/en/action/return-to-player/list?title_no=2574'],
          notes: [] },
        { id: 'solo', back: true, side: true, size: [19.8, 13.8, 1.8], title: 'Solo Leveling', author: 'Chugong & DUBU', year: 2018, end: 2021, spine: ['#17162a', '#c9c4f2', 'serif'], art: [0.3, 0.2, 0.4], link: ['Yen Press', 'https://yenpress.com/series/solo-leveling-comic'],
          notes: [] },
      ].map(TOON),
      ...[
        { id: 'beat-motion', side: true, back: true, size: [19, 12.7, 1.4], title: 'Beat & Motion', author: 'Naoki Fujita', year: 2023, end: 2025, spine: ['#cf1fb0', '#ffffff', 'heavy'], art: [0.48, 0.14, 0.38], free: PLUS(100228), link: [VIZ, 'https://www.viz.com/beat-motion'],
          notes: [] },
        { id: 'astro-baby', back: true, side: true, size: [19, 12.7, 2], title: 'Astro Baby', author: 'Shiro Moriya', year: 2024, end: 2025, spine: ['#d8141c', '#ffffff', 'heavy'], art: [0.42, 0.1, 0.38], free: PLUS(100293), link: [VIZ, 'https://www.viz.com/astro-baby'],
          notes: [] },
        { id: 'dr-stone', side: true, size: [19, 12.7, 1.1], back: true, title: 'Dr. STONE', author: 'Riichiro Inagaki & Boichi', year: 2017, end: 2022, spine: ['#e6e8da', '#3c6b35', 'heavy'], art: [0.42, 0.14, 0.4], free: PLUS(100010), link: [VIZ, 'https://www.viz.com/dr-stone'],
          notes: [] },
        { id: 'earthchild', side: true, size: [19, 12.7, 1.6], title: 'Earthchild', author: 'Hideo Shinkai', year: 2022, spine: ['#2f7fb8', '#ffffff', 'heavy'], art: [0.4, 0.32, 0.44], free: PLUS(100186), link: [VIZ, 'https://www.viz.com/earthchild'],
          notes: [] },
        { id: 'jjk', side: true, size: [19, 12.7, 1.1], back: true, title: 'Jujutsu Kaisen', author: 'Gege Akutami', year: 2018, end: 2024, spine: ['#10201f', '#d7e6df', 'heavy'], art: [0.32, 0.28, 0.4], free: PLUS(100034), link: [VIZ, 'https://www.viz.com/jujutsu-kaisen'],
          notes: [] },
        { id: 'marshal-king', side: true, back: true, size: [19, 12.7, 1.2], title: 'The Marshal King', author: 'Boichi', year: 2025, end: 2026, spine: ['#3b2c1c', '#e9d7a4', 'serif'], art: [0.2, 0.2, 0.4], free: PLUS(100437), link: [VIZ, 'https://www.viz.com/the-marshal-king'],
          notes: [] },
        { id: 'otr', side: true, back: true, size: [19, 12.7, 1.6], title: 'OTR of the Flame', author: 'Yuki Kawaguchi', year: 2025, end: 2026, spine: ['#9c1218', '#ffd9a0', 'heavy'], art: [0.3, 0.36, 0.42], free: PLUS(100493), link: [VIZ, 'https://www.viz.com/shonenjump/chapters/otr-of-the-flame'],
          notes: [] },
        { id: 'shojo-null', side: true, back: true, size: [19, 12.7, 1.1], title: 'Shojo Null', author: 'Kanae Nakanishi & Akimasa Tokunaga', year: 2023, end: 2024, spine: ['#4c6b6b', '#eef5f2', 'serif'], art: [0.36, 0.16, 0.4], free: PLUS(100263), link: [VIZ, 'https://www.viz.com/shojo-null'],
          notes: [] },
        { id: 'tenmaku', side: true, back: true, size: [19, 12.7, 1.1], title: 'Tenmaku Cinema', author: 'Yuto Tsukuda & Shun Saeki', year: 2023, spine: ['#1f2350', '#e8ecff', 'heavy'], art: [0.34, 0.16, 0.4], free: PLUS(100239), link: [VIZ, 'https://www.viz.com/tenmaku-cinema'],
          notes: [] },
        { id: 'wild-strawberry', side: true, size: [19, 12.7, 1.5], back: true, title: 'Wild Strawberry', author: 'Ire Yonemoto', year: 2023, end: 2025, spine: ['#f8f7f5', '#5a2a7a', 'serif'], art: [0.42, 0.18, 0.4], free: PLUS(100257), link: [VIZ, 'https://www.viz.com/wild-strawberry'],
          notes: [] },
        { id: 'masamune', back: true, side: true, size: [19, 12.7, 1.3], title: 'Masamune-kun’s Revenge', author: 'Hazuki Takeoka & Tiv', year: 2012, end: 2018, spine: ['#f7f3f4', '#d2335c', 'heavy'], art: [0.3, 0.2, 0.4], link: ['Seven Seas', 'https://sevenseasentertainment.com/series/masamune-kuns-revenge/'],
          notes: [] },
        { id: 'bungo', back: true, side: true, size: [19, 12.7, 1.3], title: 'Bungo Stray Dogs', author: 'Kafka Asagiri & Sango Harukawa', year: 2012, end: 'ongoing', spine: ['#1c1d24', '#e6e2d6', 'serif'], art: [0.3, 0.2, 0.4], link: ['Yen Press', 'https://yenpress.com/series/bungo-stray-dogs'],
          notes: [] },
        { id: 'komi', back: true, side: true, size: [19, 12.7, 1.8], title: 'Komi Can’t Communicate', author: 'Tomohito Oda', year: 2016, end: 2025, spine: ['#f6f6f4', '#5b3fa0', 'heavy'], art: [0.3, 0.2, 0.4], link: [VIZ, 'https://www.viz.com/komi-can-t-communicate'],
          notes: [] },
        { id: 'kubo', side: true, back: true, size: [19, 12.7, 1.1], title: 'Kubo Won’t Let Me Be Invisible', author: 'Nene Yukimori', year: 2019, end: 2023, spine: ['#f6eef0', '#e0508a', 'heavy'], art: [0.4, 0.18, 0.36], free: PLUS(100170), link: [VIZ, 'https://www.viz.com/kubo-won-t-let-me-be-invisible'],
          notes: [] },
      ].map(MANGA),
    ],
    [ // stack, bottom to top
      { id: 'maybe', back: true, side: true, size: [19.8, 13.7, 1.6], title: 'Maybe Meant to Be', author: 'honeyskein & damcho', year: 2022, end: 2025, spine: ['#f3e4e2', '#c2486a', 'serif'], art: [0.3, 0.1, 0.4], turn: 3, shift: 0, link: ['WEBTOON', 'https://www.webtoons.com/en/romance/maybe-meant-to-be/list?title_no=4208'],
        notes: [] },
      { id: 'runway', down: true, side: true, back: true, size: [19.8, 13.7, 1.1], title: 'The Runway', author: 'Domi & Nokdu', year: 2021, end: 2023, spine: ['#8d5a5c', '#fff1e6', 'serif'], art: [0.3, 0.2, 0.4], turn: -7, shift: 1.9, link: ['WEBTOON', 'https://www.webtoons.com/en/romance/the-runway/list?title_no=3691'],
        notes: [] },
      { id: 'mage', title: 'Mage & Demon Queen', author: 'Color_LES', year: 2018, end: 2023, spine: ['#4a0d18', '#f4c9cf', 'serif'], art: [0.1, 0.3, 0.4], turn: 5, shift: 0.4, link: ['WEBTOON', 'https://www.webtoons.com/en/comedy/mage-and-demon-queen/list?title_no=1438'],
        notes: [] },
      { id: 'carl', title: 'Carl', author: 'Hussein Traboulsi', year: 2017, spine: ['#c9252a', '#ffffff', 'heavy'], art: [0.3, 0.2, 0.4], turn: -5, shift: 1.5, link: ['WEBTOON', 'https://www.webtoons.com/en/slice-of-life/carl/list?title_no=1216'],
        notes: [] },
      { id: 'unordinary', back: true, side: true, size: [19.8, 13.7, 1.6], title: 'unOrdinary', author: 'uru-chan', year: 2016, end: 'ongoing', turn: 8, shift: -0.4, spine: ['#e8742c', '#ffffff', 'heavy'], free: ['WEBTOON', 'https://www.webtoons.com/en/super-hero/unordinary/list?title_no=679'], link: ['HarperCollins', 'https://www.harpercollins.com/products/unordinary-volume-1-uru-chan'],
        notes: [] },
      { id: 'i-love-yoo', title: 'I Love Yoo', author: 'Quimchee', year: 2017, end: 'ongoing', turn: -9, shift: 1.2, spine: ['#f59a1c', '#2a0f12', 'heavy'], free: ['WEBTOON', 'https://www.webtoons.com/en/drama/i-love-yoo/list?title_no=986'], link: ['WEBTOON', 'https://www.webtoons.com/en/drama/i-love-yoo/list?title_no=986'],
        notes: [] },
      { id: 'gohs', side: true, back: true, size: [19.8, 13.7, 1.6], title: 'The God of High School', author: 'Yongje Park', year: 2011, end: 2022, spine: ['#f2f0ec', '#c51f1f', 'heavy'], art: [0.5, 0.4, 0.4], turn: 6, shift: 0.3, link: ['WEBTOON', 'https://www.webtoons.com/en/action/the-god-of-high-school/list?title_no=66'],
        notes: [] },
    ].map(b => ({ size: [19.8, 13.7, 1.9], ...b })),
  ];
  const FONTS = { serif: 'Georgia, "Times New Roman", serif', heavy: '"Arial Black", "Helvetica Neue", Arial, sans-serif' };

  const root = document.getElementById('books');
  if (!root) return;
  const make = (tag, props = {}, ...inside) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...inside);
    return node;
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const LITE = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700; // phones run out of memory
  const BOOKS = SHELVES.flat();
  for (const b of BOOKS) {
    b.cover = Object.assign(new Image(), { alt: '' });
    b.file = `books/covers/${b.id}.jpg?v=7`; // raise when pictures change
    if (b.side) b.side = new Image(); // real spine
  }

  let busy = 0;
  const queue = [], AT_ONCE = LITE ? 4 : 10;
  const turn = () => new Promise(go => { if (busy < AT_ONCE) { busy++; go(); } else queue.push(go); }); // a few at a time, in order
  const fetched = async (img, src) => { // retries
    await turn();
    try { return await pulled(img, src); } finally { const next = queue.shift(); if (next) next(); else busy--; }
  };
  const pulled = async (img, src) => {
    for (let n = 0; n < 4; n++) {
      img.src = n ? `${src}?again=${n}` : src;
      try { return await img.decode(); } catch { await new Promise(done => setTimeout(done, 300 * (n + 1))); }
    }
  };

  // pictures come in behind the shelf: spines first, then the covers that show
  let reached = 0;
  const part = (b, tail) => b.file.replace('.jpg', `${tail}.jpg`), shows = b => SHELVES.some(g => g.at(-1) === b);
  const load = upTo => {
    if (reached < 1 && upTo > 0) for (const b of BOOKS) if (b.side) fetched(b.side, part(b, '-spine')).then(() => b.fresh?.());
    if (reached < 2 && upTo > 1) {
      for (const b of [...BOOKS].sort((a, b) => shows(b) - shows(a))) fetched(b.cover, b.file).then(() => b.fresh?.());
      for (const b of BOOKS) if (b.down && b.back) fetched(b.behind = new Image(), part(b, '-back')).then(() => b.fresh?.());
    }
    reached = Math.max(reached, upTo);
  };

  /* ---- Jackets ---- */
  const DOTS = 30; // per cm
  const jacket = (b, dots = DOTS, whole) => {
    const [h, d, t] = b.size.map(v => Math.round(v * dots)), fine = dots / DOTS, [paint, ink, font] = b.spine;
    const canvas = make('canvas', { width: d * 2 + t, height: h }), g = canvas.getContext('2d');
    g.fillStyle = paint;
    g.fillRect(0, 0, canvas.width, h);
    const [front, behind] = whole === true && b.manga ? [0, d + t] : [d + t, 0];
    if (whole) {
      if (b.behind?.naturalWidth) g.drawImage(b.behind, behind, 0, d, h);
      else if (b.cover.naturalWidth) { // no picture available, using soft version of the front
        const tiny = make('canvas', { width: 5, height: 7 });
        tiny.getContext('2d').drawImage(b.cover, 0, 0, 5, 7);
        g.imageSmoothingQuality = 'high';
        g.drawImage(tiny, behind, 0, d, h);
      }
    }
    if (b.cover.naturalWidth) g.drawImage(b.cover, front, 0, d, h);
    g.save();
    g.translate(d, 0);
    g.beginPath(); g.rect(0, 0, t, h); g.clip();
    g.fillStyle = paint; g.fillRect(0, 0, t, h);
    if (b.side?.naturalWidth) g.drawImage(b.side, 0, 0, t, h);
    else {
      let foot = h * 0.95;
      if (b.art && b.cover.naturalWidth) {
        const [x, y, w] = b.art, { naturalWidth: W, naturalHeight: H } = b.cover, tall = t * 1.45;
        foot = h * 0.94 - tall;
        g.drawImage(b.cover, x * W, y * H, w * W, w * W * 1.45, 0, foot, t, tall);
        foot -= h * 0.02;
      }
      g.fillStyle = ink;
      g.textBaseline = 'middle';
      g.translate(t / 2, 0);
      g.rotate(Math.PI / 2);
      const room = foot - h * 0.05, small = Math.min(t * 0.27, 20 * fine), who = b.author.split(' & ').map(n => n.split(' ').at(-1)).join(' & ');
      g.font = `600 ${small}px ${FONTS.serif}`;
      const tail = g.measureText(who).width;
      g.textAlign = 'right';
      g.fillText(who, foot, 0);
      g.textAlign = 'left';
      let size = t * 0.62;
      const face = () => { g.font = `${font === 'heavy' ? 900 : 700} ${size}px ${FONTS[font]}`; };
      face();
      size *= Math.min(1, (room - tail - h * 0.04) / g.measureText(b.title).width);
      face();
      g.fillText(b.title, h * 0.05, t * 0.02);
    }
    g.restore();
    // crease and edges
    for (const x of [d, d + t]) {
      const fade = g.createLinearGradient(x - 14 * fine, 0, x + 14 * fine, 0);
      fade.addColorStop(0, '#0000'); fade.addColorStop(0.42, '#0004'); fade.addColorStop(0.5, '#fff4'); fade.addColorStop(0.58, '#0003'); fade.addColorStop(1, '#0000');
      g.fillStyle = fade; g.fillRect(x - 14 * fine, 0, 28 * fine, h);
    }
    return canvas;
  };

  /* ---- Shelf ---- */
  const shelf = make('div', { className: 'shelf' }), view = make('canvas'), keys = make('div', { className: 'keys' });
  shelf.append(view, keys);
  let play = () => {}, look = () => {}, ready = null;
  const setup = async () => {
    const T = await import('./vendor/three.min.js?v=3');
    load(2); // pictures after what draws the shelf
    const renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 1, 900);
    camera.layers.enable(1);
    const sun = new T.DirectionalLight('#fff1dd', 2.7), fill = new T.DirectionalLight('#f3f1ff', 1.5), sky = new T.HemisphereLight('#eef1ff', '#6b5040', 0.5); // sun from the upper left throws the shadows, fill lights the covers
    sun.castShadow = true;
    sun.shadow.mapSize.set(LITE ? 1024 : 4096, LITE ? 1024 : 4096);
    sun.shadow.normalBias = 0.05;
    sun.shadow.bias = -0.0006;
    sun.shadow.radius = 6;
    scene.add(sun, sun.target, fill, fill.target, sky);

    const solid = (points, uv, faces, material) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(points), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(faces);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, material);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    };
    const texture = canvas => {
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return map;
    };
    // outline (x, z) from y0 to y1
    const wall = (line, y0, y1, material, repeat = 1) => {
      const far = [0];
      for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
      const faces = [];
      for (let i = 0; i < line.length - 1; i++) { const a = i * 2; faces.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      return solid(line.flatMap(([x, z]) => [x, y0, z, x, y1, z]), far.flatMap(f => [f / far.at(-1) * repeat, 0, f / far.at(-1) * repeat, 1]), faces, material);
    };
    const box = (x0, x1, y0, y1, z0, z1, material, tile) => {
      const p = [], uv = [], f = [];
      const side = (a, b, c, d, u, v) => { const n = p.length / 3; p.push(...a, ...b, ...c, ...d); uv.push(0, 0, u, 0, u, v, 0, v); f.push(n, n + 1, n + 2, n, n + 2, n + 3); };
      const [w, h, d] = [x1 - x0, y1 - y0, z1 - z0].map(v => v / tile);
      side([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], w, h);
      side([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], w, h);
      side([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], w, d);
      side([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], w, d);
      side([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], d, h);
      side([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], d, h);
      return solid(p, uv, f, material);
    };

    /* Acrylic */
    const THICK = 1.4, DEEP = 21, ROUND = 0.3;
    let seed = 7;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const curve = Math.PI * ROUND / 2, around = 2 * (DEEP + THICK - 4 * ROUND) + 4 * curve;
    const sheet = make('canvas', { width: 1024, height: 1024 }), lit = make('canvas', { width: 8, height: 1024 });
    const g = sheet.getContext('2d'), e = lit.getContext('2d');
    let gone = 0;
    const band = (long, clear, glow) => { // around the edge, from the front
      const y1 = 1024 * (1 - gone / around), y0 = 1024 * (1 - (gone += long) / around);
      g.fillStyle = `rgba(228,244,255,${clear})`; g.fillRect(0, y0, 1024, y1 - y0);
      e.fillStyle = glow; e.fillRect(0, y0, 8, y1 - y0);
      return [y0, y1];
    };
    band(curve, 0.62, '#9fc6da');
    const [top0, top1] = band(DEEP - 2 * ROUND, 0.12, '#05090c');
    band(curve, 0.5, '#6f93a6');
    band(THICK - 2 * ROUND, 0.42, '#587888');
    band(curve, 0.5, '#6f93a6');
    band(DEEP - 2 * ROUND, 0.06, '#000');
    band(curve, 0.62, '#9fc6da');
    band(THICK - 2 * ROUND, 0.5, '#88b2c8');
    g.save(); // light catching the top
    g.beginPath(); g.rect(0, top0, 1024, top1 - top0); g.clip();
    for (let i = 0; i < 7; i++) {
      const x = rand() * 1024, wide = 30 + rand() * 150, slant = 260, soft = 0.05 + rand() * 0.11;
      for (const turn of [-1024, 0, 1024]) {
        const shine = g.createLinearGradient(x + turn, 0, x + turn + wide, 0);
        shine.addColorStop(0, 'rgba(255,255,255,0)'); shine.addColorStop(0.5, `rgba(255,255,255,${soft})`); shine.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = shine;
        g.setTransform(1, 0, -slant / (top1 - top0), 1, slant * top1 / (top1 - top0), 0);
        g.fillRect(x + turn - slant, top0, wide + slant * 2, top1 - top0);
      }
    }
    g.restore();
    const sheetMap = texture(sheet), litMap = texture(lit);
    sheetMap.wrapS = litMap.wrapS = T.RepeatWrapping;
    const clear = new T.MeshLambertMaterial({ map: sheetMap, emissive: '#ffffff', emissiveMap: litMap, transparent: true, depthWrite: false, side: T.DoubleSide });
    const cut = new T.MeshLambertMaterial({ color: '#e4f4ff', emissive: '#7ea4b8', transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide });
    const shade = new T.ShadowMaterial({ opacity: 0.36, depthWrite: false }), sharp = LITE ? 0.5 : Math.min(devicePixelRatio, 2);
    const GLOSS = {
      name: 'Gloss',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; void main() { vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec4 vUv;\nvoid main() {\n  vec2 p = vUv.xy / vUv.w; vec3 c = vec3(0.0);\n  for (int i = -2; i <= 2; i++) c += texture2D(tDiffuse, p + vec2(0.0, float(i) * 0.0014)).rgb;\n  gl_FragColor = vec4(c / 5.0, 0.46);\n  #include <colorspace_fragment>\n}',
    };
    const plank = (x0, x1, y, z) => { // rounded edges, z is front
      const r = ROUND, ring = [];
      for (const [cz, cy, from] of [[z - r, y - r, 0], [z - DEEP + r, y - r, 1], [z - DEEP + r, y - THICK + r, 2], [z - r, y - THICK + r, 3]])
        for (let i = 0; i <= 6; i++) { const a = (from + i / 6) * Math.PI / 2; ring.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      ring.push(ring[0]);
      const p = [], uv = [], f = [];
      let far = 0;
      ring.forEach(([pz, py], i) => {
        if (i) far += Math.hypot(pz - ring[i - 1][0], py - ring[i - 1][1]);
        p.push(x0, py, pz, x1, py, pz);
        uv.push(x0 / 40, far / around, x1 / 40, far / around);
        if (i) f.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
      });
      const end = [x1, y - THICK / 2, z - DEEP / 2], cap = [], capUv = [0.5, 0.5], capF = [];
      cap.push(...end);
      ring.forEach(([pz, py], i) => { cap.push(x1, py, pz); capUv.push((z - pz) / DEEP, (py - y + THICK) / THICK); if (i) capF.push(0, i + 1, i); });
      // the top catches shadows and mirrors what stands on it
      const top = solid([x0, ROUND, 0, x1, ROUND, 0, x1, DEEP - ROUND, 0, x0, DEEP - ROUND, 0], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3], shade);
      const mirror = new T.Reflector(top.geometry, { textureWidth: Math.round(W * sharp), textureHeight: Math.round(H * sharp), clipBias: 0.003, shader: GLOSS });
      Object.assign(mirror.material, { transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      let on = true; // no mirrors on paper
      Object.defineProperty(mirror, 'visible', { get: () => on && document.documentElement.dataset.theme !== 'light', set: v => { on = v; } });
      for (const [flat, up] of [[top, 0.004], [mirror, 0.008]]) { flat.rotation.x = -Math.PI / 2; flat.position.set(0, y + up, z); }
      const parts = [solid(p, uv, f, clear), solid(cap, capUv, capF, cut), top, mirror];
      for (const part of parts) { part.castShadow = false; if (part !== mirror) part.layers.set(1); } // light passes through, and the shelves stay out of the mirrors
      return parts;
    };

    /* Page edges */
    const lines = make('canvas', { width: 64, height: 8 }), l = lines.getContext('2d');
    for (let i = 0; i < 64; i++) { const v = 205 + Math.floor(rand() * 40); l.fillStyle = `rgb(${v},${v - 6},${v - 20})`; l.fillRect(i, 0, 1, 8); }
    const paper = new T.MeshLambertMaterial({ map: texture(lines) });

    /* Books */
    const build = b => {
      const [h, d, t] = b.size, r = Math.min(0.28, t / 4), arc = [];
      for (let i = 0; i <= 5; i++) arc.push([r - r * Math.cos(i / 5 * Math.PI / 2), -r + r * Math.sin(i / 5 * Math.PI / 2)]);
      const line = [[0, -d], [0, -d / 2], ...arc, ...arc.map(([x, z]) => [t - x, z]).reverse(), [t, -d / 2], [t, -d]];
      const book = new T.Group();
      const worn = () => jacket(b, LITE ? 16 : DOTS, b.down && 'shelf'), map = texture(worn());
      b.fresh = () => { map.image = worn(); map.needsUpdate = true; wake(); }; // as its pictures arrive
      book.add(wall(line, 0, h, new T.MeshLambertMaterial({ map, side: T.DoubleSide })), box(0.06, t - 0.06, 0.12, h - 0.12, 0.14 - d, -0.12, paper, t));
      // thin edge of the cover, top and bottom
      const inner = line.map(([x, z]) => [clamp(x, 0.07, t - 0.07), Math.min(z, -0.07)]), rim = new T.MeshLambertMaterial({ color: '#e9e5dc', side: T.DoubleSide });
      for (const y of [0.001, h - 0.001]) {
        const faces = [];
        for (let i = 0; i < line.length - 1; i++) { const a = i * 2; faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        book.add(solid(line.flatMap(([x, z], i) => [x, y, z, inner[i][0], y, inner[i][1]]), Array(line.length * 4).fill(0), faces, rim));
      }
      const outer = new T.Group();
      outer.add(book);
      scene.add(outer);
      return { b, book, outer, out: 0, h, d, t };
    };
    const groups = SHELVES.map(books => books.map(build)), all = groups.flat();
    const planks = Array.from({ length: 9 }, () => new T.Group());
    let rows = [];
    for (const p of planks) scene.add(p);
    const LIFT = 0.1;
    const stays = Array.from({ length: 9 }, () => new T.Group()), ends = []; // bookends
    for (const p of stays) scene.add(p);
    const hold = new T.MeshLambertMaterial({ color: '#e4f4ff', emissive: '#35505e', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });

    /* ---- Places ---- */
    const FRONT = -1.4, rad = Math.PI / 180;
    const TURN = 24 * rad, DIP = 12 * rad, AWAY = 125; // camera
    let W = 1, H = 1, reach = 50, floors = [];
    const spot = new T.Vector3();
    const seen = (x, y, z, w, h) => { spot.set(x, y, z).project(camera); return [(spot.x + 1) / 2 * w, (1 - spot.y) / 2 * h]; };
    const EDGE = 2.6, LEAN = 11 * rad, PILE = 24.5, MOST = 9, LONG = 19.8, BROAD = 13.7; // MOST: books in the stack, of this size
    const TURNS = [3, -7, 5, -5, 8, -9, 6, -4, 7], SHIFTS = [0, 1.9, 0.4, 1.5, -0.4, 1.2, 0.3, 1.6, 0.1]; // up the stack
    const need = list => list.reduce((a, s) => a + s.t + 0.05, 0);
    let limit = 0, edge = 0, holds = 2, pile = [...groups[3]], moved = false, fixed = null, leant = 0, kept = 0, only = false; // kept: width the Pokémon display takes, only: top shelf alone
    const SHOW = [15.4, 10.8]; // the display, cm across and high // fixed: the stack stays put once books are moved by hand
    const place = (R = rows, P = pile) => {
      ends.length = 0;
      R.forEach((books, n) => {
        const up = books.filter(s => !P.includes(s)), onto = n === holds && up.length > 0, spare = limit - need(up) - (onto ? PILE : 0) - (n ? 0 : kept);
        const leaning = onto ? Math.min(2, up.length) : spare > 5 && up.length > 3 ? 2 : spare > 3.8 && up.length > 2 ? 1 : 0;
        let x = Math.min(0, spare), before = null, high = 0;
        up.forEach((s, i) => {
          const lean = i < up.length - leaning ? 0 : onto ? -LEAN : 9 * rad; // on the stack or on the row
          if (lean > 0 && !before.lean) x += s.h * Math.cos(lean) <= before.h ? s.h * Math.sin(lean) : before.h * Math.tan(lean);
          Object.assign(s, { floor: floors[n], flat: false, lean, x, y: 0 });
          x += s.t / Math.cos(lean) + 0.05;
          before = s;
        });
        ends[n] = onto || !up.length ? [null, null] : [x > 0 && x - need(up) > -0.01 ? 0 : null, leaning ? null : x]; // none where they lean
        if (n !== holds) return;
        let at = clamp((limit - 22) / 2, 1, 6);
        if (onto) { // close enough to lean on
          at = -Infinity;
          P.forEach((s, i) => {
            const turn = TURNS[i] * rad, half = s.h / 2 * Math.cos(turn) + s.d / 2 * Math.abs(Math.sin(turn));
            high += s.t + 0.02;
            at = Math.max(at, x + high * Math.tan(LEAN) - SHIFTS[i] - s.h / 2 + half + 0.1);
          });
          high = 0;
        }
        if (fixed !== null) { // books close up to the stack
          for (const s of up) s.x += fixed - at;
          at = fixed;
        }
        leant = at;
        P.forEach((s, i) => {
          Object.assign(s, { floor: floors[n], flat: true, lean: 0, x: at + SHIFTS[i], y: high, turn: TURNS[i] });
          high += s.t + 0.02;
        });
      });
    };
    const brace = (R = rows) => stays.forEach((p, n) => {
      for (const old of [...p.children]) { old.geometry.dispose(); p.remove(old); }
      if (!ends[n]) return;
      const y = floors[n], [left, right] = ends[n], z0 = FRONT - 10.5, z1 = FRONT - 0.7;
      for (const [x, way] of [[left, -1], [right, 1]]) if (x !== null) {
        const a = x + way * 0.02, b = a + way * 0.3, c = a - way * 6;
        p.add(box(Math.min(a, b), Math.max(a, b), y, y + 13, z0, z1, hold, 1), box(Math.min(b, c), Math.max(b, c), y, y + LIFT, z0, z1, hold, 1));
        for (const s of R[n]) if (!s.flat && s.x + s.t > Math.min(a, c) && s.x < Math.max(a, c)) s.y = LIFT;
      }
      for (const part of p.children) part.castShadow = false;
    });
    const settle = () => {
      const gutter = root.getBoundingClientRect().left - root.closest('.panel').getBoundingClientRect().left, room = root.clientWidth;
      const scale = clamp(room / 32, 9.5, 11);
      // shelving order
      const [novels, second, third] = groups, F = 4000, cx = room / scale / 2;
      const stack = pile.reduce((a, s) => a + s.t + 0.02, 0);
      const clear = (r, n) => Math.round(Math.max(19.5, ...r.filter(s => !pile.includes(s)).map(s => s.h + 1.3), n === holds ? stack + 2.5 : 0, n ? 0 : kept / SHOW[0] * SHOW[1] + 1) * 10) / 10; // room over the tallest book
      const across = wide(), fit = () => { kept = across ? SHOW[0] : 0; };
      if (!across) kept = 0;
      let middle = 0, from = 0, far = 10, heads = moved ? rows.map(clear) : [21.6, 20.3, 21.1];
      const TOP = ['orv', 'naruto', 'haikyuu', 'true-beauty', 'horimiya', 'kimi', 'dragon-ball', 'spy-family', 'tenmaku']; // only these go up
      const frame = () => {
        let y = heads.reduce((a, b) => a + b + THICK, 0);
        middle = y / 2;
        floors = heads.map(v => (y -= v + THICK, y + THICK));
        // cut down to the shelf
        camera.fov = 2 * Math.atan(F / 2 / (scale * AWAY)) / rad;
        camera.aspect = 1;
        camera.near = 20;
        camera.far = 320;
        camera.position.set(cx + Math.sin(TURN) * Math.cos(DIP) * AWAY, middle + Math.sin(DIP) * AWAY, Math.cos(TURN) * Math.cos(DIP) * AWAY - 8);
        camera.lookAt(cx, middle, -8);
        camera.clearViewOffset();
        camera.updateMatrixWorld(true);
        from = Math.min(...floors.map(f => seen(0, f, FRONT, F, F)[0]));
        far = 10;
        for (let k = 32; k > 0.02; k /= 2) if (Math.max(...floors.flatMap(f => [seen(far + k, f, 0, F, F)[0], seen(far + k, f, -DEEP, F, F)[0]])) < from + room - 6) far += k;
        limit = far - EDGE; // nothing stands past this
        edge = -gutter / (seen(1, floors[0], FRONT, F, F)[0] - seen(0, floors[0], FRONT, F, F)[0]); // left side of the screen
      };
      const plan = () => {
        const lists = [novels, second, third].map(l => [...l]), extra = [];
        const take = id => { for (const l of lists.slice(1)) { const i = l.findIndex(s => s.b.id === id); if (i >= 0) return l.splice(i, 1)[0]; } };
        const rise = beside => { // to the top shelf
          for (const id of TOP) {
            const n = lists.findIndex((l, i) => i && l.some(s => s.b.id === id)), s = n > 0 && lists[n].find(s => s.b.id === id);
            if (!s || need(lists[n]) + (n === 2 ? beside : 0) <= limit) continue;
            if (need(lists[0]) + s.t + 4 > limit - (across ? SHOW[0] : 0)) break;
            lists[0].splice(-1, 0, take(id));
          }
        };
        const seen1 = (l, beside = 0) => !l.length || Math.min(0, limit - need(l) - beside) + l[0].t * 0.6 >= edge; // first book still in frame
        const fits = s => need(extra) + s.t + stack * Math.tan(LEAN) + PILE <= limit;
        rise(PILE);
        if (lists.every((l, n) => seen1(l, n === 2 ? PILE : 0))) return { rows: [lists[0], lists[1], [...lists[2], ...pile]], at: 2, tall: [21.5, 20.5, 21.1] };
        // a new shelf, and the stack moves down once three books would stand there
        const down = [], [, two, three] = lists;
        while (need(three) + PILE > limit && three.length > 2) down.push(three.shift());
        while (need(two) > limit && two.length > 1) down.push(two.shift());
        if (down.length < 3 && need(down) <= limit) return { rows: [lists[0], two, [...three, ...pile], down], at: 2, tall: [21.5, 20.5, 21.1, 21.1] };
        two.unshift(...down.filter(s => second.includes(s)));
        three.unshift(...down.filter(s => third.includes(s)));
        const bungo = three.find(s => s.b.id === 'bungo');
        if (bungo && fits(bungo)) extra.push(take('bungo')); // cover shows beside the stack
        for (;;) {
          const n = need(two) > need(three) ? 1 : 2, l = lists[n];
          if (need(l) <= limit && extra.length >= 3 || l.length < 2 || !fits(l[0])) break;
          extra.unshift(l.shift());
        }
        const spill = [[]]; // whatever would still be out of frame
        for (const l of [two, three]) while (!seen1(l) && l.length > 1) { if (need(spill.at(-1)) + l[0].t > limit) spill.push([]); spill.at(-1).push(l.shift()); }
        const more = spill.filter(l => l.length);
        return { rows: [lists[0], two, three, ...more, [...extra, ...pile]], at: 3 + more.length, tall: [21.5, 20.5, 21.1, ...more.map(() => 21.1), extra.length ? 22 : 16.5] };
      };
      if (moved) { frame(); fit(); fixed = Math.min(fixed, limit - 22.5); } // left as arranged
      else for (let pass = 0; pass < 4; pass++) {
        frame();
        const made = plan();
        rows = made.rows;
        holds = made.at;
        fit();
        const tall = rows.map(clear);
        if (tall.join() === heads.join()) break;
        heads = tall;
      }
      place();
      const low = only ? floors[0] : floors.at(-1);
      const ys = [seen(0, floors[0] + heads[0], FRONT, F, F)[1], seen(far, floors[0] + heads[0], -DEEP, F, F)[1], seen(-40, low - THICK, 0, F, F)[1], seen(far, low - THICK, 0, F, F)[1]];
      const top = Math.min(...ys) - 8;
      W = Math.max(room + gutter, root.closest('.panel').clientWidth); // the whole width, for carrying books
      H = Math.round(Math.max(...ys) - top + 14);
      camera.setViewOffset(F, F, from - gutter, top, W, H);
      camera.updateProjectionMatrix();
      reach = far;
      brace();
      for (const [n, p] of planks.entries()) {
        for (const old of [...p.children]) { old.geometry.dispose(); old.dispose?.(); p.remove(old); }
        if (n < (only ? 1 : rows.length)) p.add(...plank(-130, far, floors[n], 0));
      }
      display.position.set(limit - kept, floors[0], FRONT);
      display.scale.setScalar(kept / SHOW[0] || 1);
      Object.assign(shelf.style, { marginLeft: `${-gutter}px`, width: `${W}px`, height: `${H}px` });
      renderer.setSize(W, H, false);
      sun.target.position.set(cx, middle, -8);
      sun.position.set(cx - 50, middle + 70, 26);
      fill.target.position.copy(sun.target.position);
      fill.position.set(cx + 60, middle + 20, 40);
      const span = Math.max(far, middle * 2) * 0.62 + 8;
      Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 220 });
      sun.shadow.camera.updateProjectionMatrix();
    };

    /* ---- Pokémon display ---- */
    const display = new T.Group(), pieces = [], pick = { b: { title: 'View Collection' } }, back = { b: { title: 'View Library' } }; // pieces: what can be pointed at
    display.visible = false;
    scene.add(display);
    const film = new T.MeshLambertMaterial({ color: '#f4faff', emissive: '#56646c', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
    const faced = (file, tint) => { // a picture on one side
      const m = new T.MeshLambertMaterial({ color: tint }), img = Object.assign(new Image(), { crossOrigin: 'anonymous' });
      img.onload = () => { m.map = texture(img); m.color.set('#ffffff'); m.needsUpdate = true; wake(); };
      if (file) img.src = file;
      return m;
    };
    const QUAD = [[0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]];
    const sleeved = file => { // a card in a penny sleeve, on a stand
      const g = new T.Group(), leaf = new T.Group(), w = 6.7, h = 9.3, x = 0.2, y = 0.12;
      const stand = [box(1.2, w - 1.2, 0, 0.25, -3, -0.2, hold, 1), box(1.2, w - 1.2, 0.25, 0.8, -0.7, -0.5, hold, 1), box(1.7, w - 1.7, 0.25, 3.8, -2.35, -2.15, hold, 1)];
      const sleeve = [0.03, -0.07].map(z => solid([0, 0, z, w, 0, z, w, h, z, 0, h, z], ...QUAD, film));
      for (const part of [...sleeve, ...stand]) part.castShadow = false;
      leaf.add(solid([x, y, 0, x + 6.3, y, 0, x + 6.3, y + 8.8, 0, x, y + 8.8, 0], ...QUAD, faced(file, '#d8d2c2')), solid([x + 6.3, y, -0.04, x, y, -0.04, x, y + 8.8, -0.04, x + 6.3, y + 8.8, -0.04], ...QUAD, new T.MeshLambertMaterial({ color: '#2b4f9e' })), ...sleeve);
      leaf.position.set(0, 0.27, -0.78);
      leaf.rotation.x = -12 * rad;
      g.add(leaf, ...stand);
      g.userData.leaf = leaf;
      return g;
    };
    const lay = (node, w, h, d, x, y, z, turn) => { node.position.set(x, y, z); node.rotation.y = turn * rad; pieces.push({ node, w, h, d }); display.add(node); };
    (async () => {
      let best = [];
      try { best = (await (await fetch(`cards/cards.json?d=${new Date().toLocaleDateString('en-CA')}`)).json()).cards.filter(c => c.image && c.condition !== 'Sealed').sort((a, b) => b.price - a.price); } catch { /* cases stay empty */ }
      [[0.6, -5.2, 30], [8.3, -2.6, -7]].forEach(([x, z, turn], i) => lay(sleeved(best[i] && `${best[i].image}/high.webp`), 6.7, 9.8, 3, x, 0, z, turn)); // the two dearest
      wake();
    })();

    /* ---- Motion ---- */
    const OUT = 3.2; // how far a book slides forward
    const SLIDE = 0.55, ROW = 1.15, HIGH = 2.1, DROP = 0.16, HOPS = [[0.15, 0.55], [0.09, 0.15]]; // seconds, cm
    const ease = v => 1 - (1 - v) ** 4;
    let began = 0, over = true, hot = null, awake = false, held = null, snug = false, grab = [0, 0]; // held: being dragged, snug: resting on the stack
    const pose = now => {
      let moving = false;
      planks.forEach((p, n) => {
        const k = clamp((now - n * ROW) / SLIDE, 0, 1);
        p.position.x = -(1 - ease(k)) * (reach + 45);
        p.visible = k > 0;
        if (k < 1) moving = true;
      });
      const shown = now - SLIDE + 0.08;
      display.visible = kept > 0 && shown > 0;
      display.position.y = floors[0] + (shown < DROP ? HIGH * (1 - (Math.max(shown, 0) / DROP) ** 2) : 0);
      stays.forEach((p, n) => { // just ahead of the books
        const k = (now - n * ROW - SLIDE + 0.14) / 0.12;
        p.visible = k > 0 && (!only || !n);
        p.scale.set(1, 0.3 + 0.7 * clamp(k, 0, 1), 1);
        p.position.y = (floors[n] || 0) * (1 - p.scale.y);
      });
      rows.forEach((row, n) => row.forEach((s, i) => { // a whole shelf at once
        const free = s === held && !snug, gx = s.x, gy = s.floor + s.y; // free: carried by the pointer
        let k = now - n * ROW - SLIDE + 0.08, up = 0, tip = free ? 0 : s.lean || 0, spin = 0;
        const grown = clamp(k / 0.1, 0, 1);
        s.outer.visible = k > 0 && (!only || !n);
        s.outer.scale.set(1, 0.4 + 0.6 * grown, 1);
        if (k < 1) moving = true;
        if (k < DROP) { up = HIGH * (1 - (Math.max(k, 0) / DROP) ** 2); spin = (1 - Math.max(k, 0) / DROP) * (i % 2 ? 0.05 : -0.05); }
        k -= DROP;
        for (const [time, high] of HOPS) { if (k > 0 && k < time) up = 4 * high * (k / time) * (1 - k / time); k -= time; }
        if (s.lean && !free) {
          const v = clamp((k + 0.12) / 0.26, 0, 1), back = clamp((k - 0.14) / 0.18, 0, 1);
          tip = s.lean * (v * v - 0.12 * Math.sin(back * Math.PI));
        }
        if (free) [s.cx, s.cy] = [grab[0] - s.t / 2, grab[1] - s.h / 2];
        else if (!over || s.cx === undefined || calm.matches) [s.cx, s.cy] = [gx, gy];
        else if (Math.abs(gx - s.cx) + Math.abs(gy - s.cy) > 0.02) { s.cx += (gx - s.cx) * 0.25; s.cy += (gy - s.cy) * 0.25; moving = true; } // slides over
        else [s.cx, s.cy] = [gx, gy];
        s.outer.position.set(s.cx, s.cy + up, free ? FRONT + 2.5 : FRONT);
        s.outer.rotation.set(0, 0, 0);
        s.book.rotation.set(0, 0, 0);
        s.book.position.set(0, 0, 0);
        if (s.flat && !free) {
          const a = s.turn * rad, dx = (LONG - s.h) / 2, dz = (BROAD - s.d) / 2; // front right corners line up
          s.outer.position.x += LONG / 2 + dx * Math.cos(a) + dz * Math.sin(a);
          s.outer.position.z += dz * Math.cos(a) - dx * Math.sin(a) - BROAD / 2;
          s.outer.rotation.y = (s.turn + spin * 50) * rad;
          const f = s.b.down ? -1 : 1; // face down for spines that read upwards
          s.book.rotation.z = f * Math.PI / 2;
          s.book.position.set(f * s.h / 2, s.b.down ? s.t : 0, s.d / 2);
        } else {
          s.outer.rotation.z = tip + spin;
          if (s.lean < 0 && !free) { s.outer.position.x += s.t; s.book.position.x = -s.t; } // tips the other way
        }
        const to = s === hot ? 1 : 0;
        s.out += (to - s.out) * (calm.matches ? 1 : 0.2);
        if (Math.abs(to - s.out) > 0.004) moving = true; else s.out = to;
        s.book.position.z += s.out * OUT;
      }));
      return moving;
    };
    const corner = new T.Vector3();
    const outline = s => { // the spine on the page
      s.outer.updateWorldMatrix(true, true);
      return [[0, 0], [s.t, 0], [s.t, s.h], [0, s.h]].map(([x, y]) => {
        s.book.localToWorld(corner.set(x, y, 0)).project(camera);
        return [(corner.x + 1) / 2 * W, (1 - corner.y) / 2 * H];
      });
    };
    let zone = [0, 0, 0, 0];
    const pin = () => {
      all.forEach(s => {
        const quad = outline(s), xs = quad.map(p => p[0]), ys = quad.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
        Object.assign(s.key.style, { left: `${x}px`, top: `${y}px`, width: `${Math.max(...xs) - x}px`, height: `${Math.max(...ys) - y}px` });
        s.key.hidden = !s.outer.visible;
      });
      zone = [Infinity, Infinity, -Infinity, -Infinity]; // around the whole display
      for (const { node, w, h, d } of pieces) {
        node.updateWorldMatrix(true, false);
        for (let i = 0; i < 8; i++) {
          node.localToWorld(corner.set(i & 1 ? w : 0, i & 2 ? h : 0, i & 4 ? -d : 0)).project(camera);
          const x = (corner.x + 1) / 2 * W, y = (1 - corner.y) / 2 * H;
          zone = [Math.min(zone[0], x - 8), Math.min(zone[1], y - 8), Math.max(zone[2], x + 8), Math.max(zone[3], y + 8)];
        }
      }
      Object.assign(door.style, { left: `${zone[0]}px`, top: `${zone[1]}px`, width: `${zone[2] - zone[0]}px`, height: `${zone[3] - zone[1]}px` });
      door.hidden = !kept || !pieces.length;
    };
    const draw = time => {
      const now = over ? 99 : (time - began) / 1000, moving = pose(now);
      if (!over && now > ROW * (rows.length - 1) + SLIDE + 1.1) over = true;
      renderer.render(scene, camera);
      if (moving || !over) requestAnimationFrame(draw);
      else { awake = false; pin(); }
    };
    const wake = () => { if (!awake) { awake = true; requestAnimationFrame(draw); } };
    const tip = make('div', { className: 'tip' });
    shelf.append(tip);
    const hint = e => {
      const r = shelf.getBoundingClientRect(), x = e.clientX - r.left + 14, y = e.clientY - r.top + 18;
      tip.style.left = `${Math.max(4, Math.min(x, r.width - tip.offsetWidth - 4))}px`;
      tip.style.top = `${y + tip.offsetHeight > r.height - 4 ? y - tip.offsetHeight - 26 : y}px`;
    };
    const ring = make('div', { className: 'ring' });
    shelf.append(ring);
    const hull = points => { // around the outside
      const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = list => {
        const out = [];
        for (const q of list) { while (out.length > 1 && turn(out.at(-2), out.at(-1), q) <= 0) out.pop(); out.push(q); }
        return out.slice(0, -1);
      };
      return [...half(p), ...half(p.reverse())];
    };
    const cast = (node, list) => { // onto the page
      node.updateWorldMatrix(true, false);
      return list.map(([x, y, z]) => { node.localToWorld(corner.set(x, y, z)).project(camera); return [(corner.x + 1) / 2 * W, (1 - corner.y) / 2 * H]; });
    };
    const block = (w, h, d) => Array.from({ length: 8 }, (_, i) => [i & 1 ? w : 0, i & 2 ? h : 0, i & 4 ? -d : 0]);
    const trace = s => { // a line around what leads to the other page
      const shapes = s === pick ? pieces.map(p => cast(p.node.userData.leaf, [[0, 0, 0], [6.7, 0, 0], [6.7, 9.3, 0], [0, 9.3, 0]]))
        : s === back ? all.filter(b => b.outer.visible).map(b => hull(cast(b.book, block(b.t, b.h, b.d)))) : [];
      const drawn = shapes.map(q => `<polygon points="${q.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`).join('');
      ring.innerHTML = drawn && `<svg width="${W}" height="${H}"><mask id="ring-out" maskUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#000">${drawn}</g></mask><g mask="url(#ring-out)" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round">${drawn}</g></svg>`;
    };
    const heat = s => { if (s !== hot) { hot = s; view.style.cursor = s ? 'pointer' : ''; tip.replaceChildren(...(s ? [make('b', { textContent: s.b.title }), ...(s.b.author ? [make('span', { textContent: s.b.author })] : [])] : [])); tip.classList.toggle('on', !!s); trace(s); wake(); } };
    const eye = new T.Vector3(), aim = new T.Vector3();
    const strike = (node, w, h, d, x, y) => { // how far along the line of sight
      node.updateWorldMatrix(true, false);
      node.worldToLocal(eye.copy(camera.position));
      node.worldToLocal(aim.set(x, y, 0.5).unproject(camera)).sub(eye);
      let a = 0, b = Infinity;
      for (const [axis, low, high] of [['x', 0, w], ['y', 0, h], ['z', -d, 0]]) {
        const one = (low - eye[axis]) / aim[axis], two = (high - eye[axis]) / aim[axis];
        a = Math.max(a, Math.min(one, two));
        b = Math.min(b, Math.max(one, two));
      }
      return a < b ? a : Infinity;
    };
    const under = e => { // the nearest book
      const r = view.getBoundingClientRect(), x = (e.clientX - r.x) / r.width * 2 - 1, y = 1 - (e.clientY - r.y) / r.height * 2;
      let found = null, near = Infinity;
      for (const s of all) {
        const a = s.outer.visible ? strike(s.book, s.t, s.h, s.d + (s === hot ? s.out * OUT : 0), x, y) : Infinity;
        if (a < near) { near = a; found = s; }
      }
      if (display.visible) for (const p of pieces) if (strike(p.node, p.w, p.h, p.d, x, y) < near) { near = strike(p.node, p.w, p.h, p.d, x, y); found = pick; }
      return only && found && found !== pick ? back : found;
    };
    const live = s => s && (over || (performance.now() - began) / 1000 > rows.findIndex(r => r.includes(s)) * ROW + SLIDE + 0.85) ? s : null;
    view.addEventListener('pointermove', e => { if (!press && e.pointerType === 'mouse') { heat(live(under(e))); hint(e); } });
    view.addEventListener('pointerleave', () => heat(null));
    const open = s => { heat(null); if (s === pick) swap(false); else if (only) swap(true); else read(s.b, s.key); };
    view.addEventListener('click', e => { const s = !dragged && live(under(e)); if (s) open(s); });

    /* ---- Moving books ---- */
    let press = null, drop = null, dragged = false;
    const marks = ['top', 'low'].map(side => make('i', { className: `mark ${side}` }));
    shelf.append(...marks);
    const meet = e => { // where the pointer meets the spines
      const r = view.getBoundingClientRect();
      eye.copy(camera.position);
      aim.set((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2, 0.5).unproject(camera).sub(eye);
      const k = (FRONT - eye.z) / aim.z;
      return [eye.x + aim.x * k, eye.y + aim.y * k];
    };
    const slot = ([x, y]) => {
      const n = rows.findIndex((r, i) => y >= floors[i] - 1.5 && y < floors[i] + 22.5);
      if (n < 0) return null;
      const up = rows[n].filter(s => s !== held && !pile.includes(s)), rest = pile.filter(s => s !== held);
      const piled = rest.reduce((a, s) => a + s.t + 0.02, 0), cap = !rest.length || y > floors[n] + piled - rest.at(-1).t / 2; // onto the top
      if (n === holds && x > leant - 0.8) return { n, stack: true, cap, ok: rest.length < MOST, x: leant + 10, over: leant + 10, top: floors[n] + piled + 1.2 };
      let i = up.findIndex(s => x < s.x + s.t / 2);
      if (i < 0) i = up.length;
      const home = rows[n].includes(held) && !pile.includes(held);
      const room = home || need(up) + held.t + 0.05 + (n === holds ? PILE : 0) <= (!n && kept ? limit - kept - 0.5 : limit - edge); // full at the edge of the screen
      const side = up[i - 1], by = up[i] || side, gap = up[i] ? up[i].x - 0.03 : side ? side.x + side.t / Math.cos(side.lean) + 0.03 : n === holds ? leant - 3 : 0;
      const tall = by ? by.h * Math.cos(by.lean) : 19, tilt = by ? -by.h * Math.sin(by.lean) : 0; // along a leaning book
      return { n, i, ok: room, x: gap, over: gap + tilt * (tall + 0.5) / tall, top: floors[n] + tall + 0.5 };
    };
    const after = d => { // the shelves with the book set down there
      const P = pile.filter(s => s !== held), R = rows.map(r => r.filter(s => s !== held && !pile.includes(s)));
      if (d.stack) P.splice(d.cap || pile.at(-1) === held ? P.length : Math.max(0, P.length - 1), 0, held); // under the top book
      else R[d.n].splice(d.i, 0, held);
      R[holds].push(...P);
      return [R, P];
    };
    const sheer = (s, on) => { // translucent
      for (const part of s.book.children) {
        if (on) { part.userData.solid = part.material; part.material = Object.assign(part.material.clone(), { transparent: true, opacity: 0.5, depthWrite: false }); }
        else { part.material.dispose(); part.material = part.userData.solid; }
      }
    };
    const point = () => { // arrows at the gap
      const show = held && drop && !snug;
      marks.forEach((m, k) => {
        m.classList.toggle('on', !!show && !(k && drop.stack));
        if (!show) return;
        const [px, py] = k ? seen(drop.x, floors[drop.n] - THICK - 0.3, 0, W, H) : seen(drop.over, drop.top, FRONT, W, H);
        m.style.transform = `translate(${px}px, ${py}px)`;
        m.style.setProperty('--mark', drop.ok ? '#3ddc84' : '#ff4d5e');
      });
    };
    view.addEventListener('pointerdown', e => {
      if (!over || e.button || e.pointerType === 'touch') return;
      const s = under(e);
      if (s && s !== pick && !only) press = { s, x: e.clientX, y: e.clientY };
    });
    addEventListener('pointermove', e => {
      if (!press) return;
      if (!held) {
        if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return;
        held = press.s;
        heat(null);
        sheer(held, true);
        if (fixed === null) fixed = leant;
        view.style.cursor = 'grabbing';
      }
      grab = meet(e);
      drop = slot(grab);
      const was = snug;
      snug = drop && drop.stack && drop.ok ? drop.cap ? 2 : 1 : 0;
      if (snug !== was) { const [R, P] = snug ? after(drop) : [rows, pile]; place(R, P); brace(R); } // shown in the stack until let go
      point();
      wake();
    });
    const release = () => {
      if (!press) return;
      const s = held;
      press = null;
      if (!s) return;
      dragged = true;
      setTimeout(() => { dragged = false; });
      if (drop && drop.ok) { [rows, pile] = after(drop); moved = true; }
      else if (!moved) fixed = null;
      held = null;
      snug = false;
      drop = null;
      sheer(s, false);
      view.style.cursor = '';
      settle(); // shelves make room for what stands on them
      point();
      wake();
    };
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    keys.replaceChildren(...all.map(s => {
      s.key = make('button', { type: 'button' });
      s.key.setAttribute('aria-label', `${s.b.title} by ${s.b.author}`);
      s.key.addEventListener('focus', () => { if (s.key.matches(':focus-visible')) heat(only ? back : s); });
      s.key.addEventListener('blur', () => heat(null));
      s.key.addEventListener('click', () => open(s));
      return s.key;
    }));
    const door = make('button', { type: 'button', className: 'door' });
    door.setAttribute('aria-label', 'Pokémon cards');
    door.addEventListener('focus', () => { if (door.matches(':focus-visible')) heat(pick); });
    door.addEventListener('blur', () => heat(null));
    door.addEventListener('click', () => open(pick));
    keys.append(door);
    let size = 0;
    new ResizeObserver(() => { if (root.clientWidth && root.clientWidth !== size) { size = root.clientWidth; settle(); wake(); } }).observe(root);
    size = root.clientWidth;
    settle();
    addEventListener('theme', wake);
    play = () => { began = performance.now(); over = calm.matches; wake(); };
    look = alone => { only = alone; settle(); if (over) { pose(99); renderer.render(scene, camera); } wake(); }; // drawn at once, nothing flashes
  };
  const plain = () => { // no 3D here
    shelf.classList.add('plain');
    keys.replaceChildren(...BOOKS.map(b => {
      const key = make('button', { type: 'button', textContent: b.title });
      key.addEventListener('click', () => read(b, key));
      return key;
    }));
  };

  /* ---- Open book ---- */
  const stage = make('div', { className: 'stage', tabIndex: -1 }), named = make('div', { className: 'named' }), free = make('p');
  const control = (textContent, label, run) => {
    const b = make('button', { type: 'button', textContent });
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', run);
    return b;
  };
  const other = by => { const i = (BOOKS.indexOf(book) + by + BOOKS.length) % BOOKS.length; read(BOOKS[i], keys.children[i]); };
  const room = make('dialog', { id: 'library' }, stage, make('div', { className: 'controls' }, named,
    make('div', {}, control('←', 'Previous book', () => other(-1)), control('→', 'Next book', () => other(1))),
    make('div', {}, free, control('Exit', '', () => room.close()))));
  document.body.append(room);
  const go = ([name, href], words = name) => make('a', { href, target: '_blank', rel: 'noopener', textContent: words });
  let book, from, web = null, model = null, way = 1, turned = 0, visit = 0;

  const read = async (b, key) => {
    const mine = ++visit;
    [book, from, turned] = [b, key, 0];
    way = b.manga ? -1 : 1; // right to left
    room.setAttribute('aria-label', `${b.title} by ${b.author}`);
    const title = go(b.link, b.title);
    title.title = `${b.title} at ${b.link[0]}`;
    named.replaceChildren(make('p', {}, title, ` (${b.end && b.end !== b.year ? `${b.year} – ${b.end}` : b.year})`), make('p', { textContent: b.author })); // years it ran
    free.replaceChildren(...(b.free ? [go(b.free, `Free ${b.free[2] || 'chapters'} on ${b.free[0]}`)] : []));
    if (!room.open) room.showModal();
    stage.focus();
    if (!b.cover.naturalWidth) await pulled(b.cover, b.file);
    if (b.side && !b.side.naturalWidth) await pulled(b.side, part(b, '-spine'));
    if (b.back && !b.behind?.naturalWidth) await pulled(b.behind ||= new Image(), part(b, '-back'));
    model ||= await start();
    if (mine === visit && room.open) model.load();
  };

  const start = async () => {
    const T = await import('./vendor/three.min.js?v=3');
    const canvas = make('canvas'), spread = make('div', { className: 'spread' });
    stage.replaceChildren(canvas, spread);
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(10, 1, 1, 900), sun = new T.DirectionalLight('#fff', 0.47 * Math.PI);
    sun.position.set(-0.25, 0.35, 1);
    scene.add(new T.AmbientLight('#fff', 0.55 * Math.PI), sun);
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const CLOSED = Math.PI / 2, LEAVES = 240, TURN = 0.6, STEPS = 36, SLICES = 6, THICK = 0.12, ROOT = THICK + 0.03;
    const turnedBy = (x, y) => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), x).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), y));
    const FLAT = new T.Quaternion(), REST = { left: turnedBy(0.28, CLOSED + 0.45), right: turnedBy(0.28, -CLOSED - 0.45) }; // which cover faces front
    const q = REST.left.clone(), qTo = q.clone();
    const meshes = [];
    let bound = null, PAGE, BOARD, SPINE, BLOCK, along, REACH, parts;
    let fold = CLOSED, foldTo = CLOSED, at = 0, turn = null, w = 1, h = 1, single = false, stale = true, awake = false, last = 0, end = false, scale = 1;

    /* Shapes */
    const surface = (points, faces, uv, material) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(points * 3), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(faces);
      const mesh = new T.Mesh(g, material);
      mesh.frustumCulled = false;
      bound.add(mesh);
      meshes.push(mesh);
      return mesh;
    };
    const grid = (rows, cols, from = 0) => {
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = from + r * (cols + 1) + c, b = a + cols + 1; out.push(a, b, a + 1, b, b + 1, a + 1); }
      return out;
    };
    const place = (mesh, points) => {
      const p = mesh.geometry.attributes.position;
      points.forEach(([x, y, z], i) => p.setXYZ(i, x, y, z));
      p.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    };
    const curve = (under, tilt) => {
      const c = Math.cos(tilt), s = Math.sin(tilt), dip = Math.min(0.15, under * 0.4) * c;
      return along.map(l => {
        const out = mix(ROOT + l, (BLOCK - SPINE) / 2 - under + l * REACH / PAGE.w, c), high = THICK + 0.01 + under - dip * (1 - smooth(0, 0.8, l));
        return [SPINE / 2 + out * c - high * s, out * s + high * c];
      });
    };
    const lines = make('canvas', { width: 4, height: 512 }), ink = lines.getContext('2d');
    for (let i = 0; i < 128; i++) { const v = 250 - (i * 37 % 11) * 4; ink.fillStyle = `rgb(${v},${v - 5},${v - 18})`; ink.fillRect(0, i * 4, 4, 4); }
    const map = source => {
      const m = new T.CanvasTexture(source);
      m.colorSpace = T.SRGBColorSpace;
      m.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return m;
    };
    const edgeMap = map(lines), paint = (props, side = T.DoubleSide) => new T.MeshLambertMaterial({ side, ...props });

    const assemble = () => {
      if (bound) {
        for (const m of meshes.splice(0)) { m.geometry.dispose(); if (m.material.map && m.material.map !== edgeMap) m.material.map.dispose(); m.material.dispose(); }
        scene.remove(bound);
      }
      bound = new T.Group();
      scene.add(bound);
      const [tall, deep, thick] = book.size;
      PAGE = { w: deep - 0.25, h: tall - 0.3 };
      BOARD = { w: deep, h: tall };
      SPINE = thick;
      BLOCK = thick - THICK * 2 - 0.06;
      along = Array.from({ length: STEPS + 1 }, (_, j) => PAGE.w * (j / STEPS) ** 1.7);
      REACH = PAGE.w + (SPINE - BLOCK) / 2 + ROOT;

      const wrap = map(jacket(book, LITE ? 36 : 60, true)), art = paint({ map: wrap }), card = paint({ color: '#e9e5dc' }), lining = paint({ color: '#f4f1ea' });
      const sheet = facing => {
        const mesh = surface((STEPS + 1) * 2, grid(STEPS, 1), Array((STEPS + 1) * 4).fill(0), paint({ color: '#fbf9f4', vertexColors: true }, facing));
        mesh.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(along.flatMap(l => Array(6).fill(mix(0.7, 1, smooth(-0.2, 1, l))))), 3));
        return mesh;
      };
      const drape = (mesh, line) => place(mesh, line.flatMap(([x, z]) => [[x, -PAGE.h / 2, z], [x, PAGE.h / 2, z]]));
      const half = sign => {
        const row = STEPS + 1, one = row * (SLICES + 1), side = 2 * (SLICES + 1), uv = [];
        for (let n = 0; n < 2; n++) for (let e = 0; e <= SLICES; e++) for (let j = 0; j <= STEPS; j++) uv.push(0, e / SLICES);
        for (let n = 0; n < 2; n++) for (let e = 0; e <= SLICES; e++) uv.push(0, e / SLICES, 1, e / SLICES);
        const edges = surface(one * 2 + side * 2, [...grid(SLICES, STEPS), ...grid(SLICES, STEPS, one), ...grid(SLICES, 1, one * 2), ...grid(SLICES, 1, one * 2 + side)], uv, paint({ map: edgeMap }));
        const page = sheet(T.DoubleSide);
        return leaves => {
          edges.visible = page.visible = leaves > 0;
          if (!leaves) return null;
          const slices = Array.from({ length: SLICES + 1 }, (_, e) => curve(BLOCK * leaves / LEAVES * e / SLICES, fold).map(([x, z]) => [x * sign, z])), points = [];
          for (const y of [PAGE.h / 2, -PAGE.h / 2]) for (const s of slices) for (const [x, z] of s) points.push([x, y, z]);
          for (const j of [STEPS, 0]) for (const s of slices) points.push([s[j][0], -PAGE.h / 2, s[j][1]], [s[j][0], PAGE.h / 2, s[j][1]]);
          place(edges, points);
          drape(page, slices[SLICES]);
          return slices[SLICES][0];
        };
      };
      const [cw, ct] = [deep / (deep * 2 + thick), thick / (deep * 2 + thick)]; // shares of the jacket
      const cover = sign => {
        const g = new T.Group(), H = BOARD.h / 2, k = THICK, held = bound;
        held.add(g);
        const put = (points, material, uv = Array(points.length * 2).fill(0)) => { const m = surface(points.length, grid(points.length / 2 - 1, 1), uv, material); place(m, points); g.add(m); };
        const ls = [0, 0.25, 0.4, 0.55, BOARD.w * 0.5, BOARD.w - 0.05, BOARD.w], dip = l => (l === 0.4 ? 0.04 : l === BOARD.w ? 0.03 : 0);
        put(ls.flatMap(l => [[l * sign, -H, dip(l)], [l * sign, H, dip(l)]]), art, ls.flatMap(l => { const u = sign > 0 ? cw * (1 - l / BOARD.w) : cw + ct + cw * l / BOARD.w; return [u, 0, u, 1]; }));
        put([[BOARD.w * sign, -H, 0.03], [BOARD.w * sign, H, 0.03], [BOARD.w * sign, -H, k], [BOARD.w * sign, H, k]], card);
        for (const y of [-H, H]) put(ls.flatMap(l => [[l * sign, y, dip(l)], [l * sign, y, k]]), card);
        put([[0, -H, k], [0, H, k], [BOARD.w * sign, -H, k], [BOARD.w * sign, H, k]], lining);
        g.position.x = sign * SPINE / 2;
        return () => { g.rotation.y = -sign * fold; };
      };
      const covers = [cover(-1), cover(1)], left = half(-1), right = half(1), s = SPINE / 2, H = BOARD.h / 2;
      const back = surface(4, grid(1, 1), [cw + ct, 0, cw + ct, 1, cw, 0, cw, 1], art), inner = surface(4, grid(1, 1), Array(8).fill(0), lining);
      place(back, [[-s, -H, 0], [-s, H, 0], [s, -H, 0], [s, H, 0]]);
      place(inner, [[-s, -H, THICK], [-s, H, THICK], [s, -H, THICK], [s, H, THICK]]);
      const recto = sheet(T.FrontSide), verso = sheet(T.BackSide);
      parts = () => {
        for (const c of covers) c();
        left(turn ? turn.lo : at);
        right(LEAVES - (turn ? turn.hi : at));
        recto.visible = verso.visible = !!turn;
        if (turn) {
          const ease = turn.p * turn.p * (3 - 2 * turn.p), lift = Math.sin(Math.PI * ease);
          const a = curve(BLOCK * (1 - turn.lo / LEAVES), fold), b = curve(BLOCK * turn.hi / LEAVES, fold), rx = mix(a[0][0], -b[0][0], ease), rz = mix(a[0][1], b[0][1], ease);
          const line = along.map((l, j) => {
            if (!j) return [rx, rz];
            const [ax, az] = [a[j][0] - a[0][0], a[j][1] - a[0][1]], [bx, bz] = [b[j][0] - b[0][0], b[j][1] - b[0][1]];
            const t = clamp(ease + lift * (turn.to ? 1 : -1) * 0.13 * (l / PAGE.w * 2 - 1), 0, 1), angle = mix(Math.atan2(az, ax), Math.PI - Math.atan2(bz, bx), t), r = mix(Math.hypot(ax, az), Math.hypot(bx, bz), t);
            return [rx + r * Math.cos(angle), rz + r * Math.sin(angle) + 0.01];
          });
          drape(recto, line);
          drape(verso, line);
        }
        bound.position.z = mix(-0.2, -BOARD.w / 2, Math.sin(fold));
      };
    };

    /* Drawing */
    const isOpen = () => foldTo === 0;
    const distance = () => {
      const open = 1 - fold / CLOSED, askew = open * smooth(0.12, 1, q.angleTo(FLAT));
      const fitW = mix((BOARD.w + SPINE) * 1.3, single ? PAGE.w + 1 : BOARD.w * 2 + SPINE + 1, open) + askew * 8, fitH = mix(BOARD.h * 1.22, BOARD.h + 0.8, open) + askew * 8;
      return Math.max(fitH, fitW / (w / h)) / (2 * Math.tan(camera.fov * Math.PI / 360));
    };
    const gutter = () => BLOCK * (at / LEAVES - 0.5), width = () => PAGE.w + (SPINE - BLOCK) / 2 + ROOT;
    const middle = () => (single ? gutter() + way * width() / 2 : 0) * (1 - fold / CLOSED);
    const settled = () => isOpen() && fold < 0.012 && !turn && q.angleTo(FLAT) < 0.012;
    const lay = () => { // page contents over the paper
      spread.classList.toggle('shown', settled());
      if (settled()) spread.style.transform = `translate(-50%, -50%) translateX(${(gutter() - middle() + (single ? way * width() / 2 : 0)) * scale}px)`;
    };
    const wake = () => { if (!awake) { awake = true; last = 0; requestAnimationFrame(draw); } };
    const draw = now => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const pull = rate => (calm.matches ? 1 : 1 - Math.exp(-rate * dt));
      let busy = false;
      if (fold !== foldTo) { fold = Math.abs(fold - foldTo) < 0.002 ? foldTo : mix(fold, foldTo, pull(7)); busy = stale = true; }
      if (q.angleTo(qTo) > 0.0015) { q.slerp(qTo, pull(7)); busy = true; } else q.copy(qTo);
      if (turn) {
        turn.p = clamp(turn.p + (turn.to ? 1 : -1) * (calm.matches ? 1 : dt / TURN), 0, 1);
        if (turn.p === turn.to) turn = null;
        busy = stale = true;
      }
      if (stale) { parts(); stale = false; }
      scene.quaternion.copy(q);
      const d = distance();
      camera.position.set(middle(), 0, d);
      camera.near = Math.max(1, d - 60);
      camera.far = d + 60;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      lay();
      if (busy) requestAnimationFrame(draw); else awake = false;
    };

    /* Moving through */
    const jump = n => { if (n === at) return; turn = { lo: Math.min(at, n), hi: Math.max(at, n), p: n > at ? 0 : 1, to: n > at ? 1 : 0 }; at = n; };
    const openUp = () => { foldTo = 0; qTo.copy(FLAT); wake(); };
    const shut = to => { foldTo = CLOSED; end = to === 'end'; qTo.copy(REST[(way > 0) !== end ? 'left' : 'right']); lay(); wake(); };
    const step = right => {
      const to = right * way;
      if (!isOpen()) { if (end === (to < 0)) openUp(); return; }
      if (turn) turn = null;
      const flat = q.angleTo(FLAT) < 0.3;
      qTo.copy(FLAT);
      if (!flat) return wake();
      if (web && !web.contentWindow?.ready) return void (to < 0 && shut('start'));
      const moved = web ? web.contentWindow.flip(to) : turned + to >= 0 && turned + to < spread.children.length;
      if (!moved) return shut(to < 0 ? 'start' : 'end');
      turned += to;
      if (!web) spread.dataset.at = turned;
      jump(at + to * way);
      stale = true;
      spread.classList.remove('shown');
      wake();
    };
    const resize = () => {
      const s = stage.getBoundingClientRect();
      if (!s.width || !s.height || !book || !bound) return;
      const was = single;
      [w, h] = [s.width, s.height];
      single = w < 620;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const [f, r] = [fold, q.clone()];
      [fold] = [0]; q.copy(FLAT);
      scale = h / (2 * Math.tan(camera.fov * Math.PI / 360) * (distance() + 0.2 - THICK - BLOCK * 0.8));
      fold = f; q.copy(r);
      Object.assign(spread.style, { width: `${Math.round(width() * scale) * (single ? 1 : 2)}px`, height: `${Math.round(PAGE.h * scale)}px` });
      if (single !== was) fill();
      stale = true;
      wake();
    };
    const fill = () => {
      turned = 0;
      web = null;
      at = way > 0 ? 0 : LEAVES;
      turn = null;
      spread.className = `spread${way < 0 ? ' rtl' : ''}${single ? ' single' : ''}`;
      spread.dataset.at = 0;
      if (book.google) {
        web = make('iframe', { src: `books/preview.html?isbn=${book.google}${way < 0 ? '&rtl' : ''}${single ? '&single' : ''}`, title: `Preview of ${book.title} from Google Books` });
        spread.replaceChildren(web);
      } else {
        const art = Array.from({ length: book.plates || 0 }, (_, i) => make('img', { src: `books/pages/${book.id}-${i + 1}.jpg`, alt: `Artwork from ${book.title}` })), half = Math.ceil(art.length / 2);
        spread.replaceChildren(make('div', { className: 'page' }, make('h4', { textContent: book.title }), make('p', { textContent: book.author }), make('p', { textContent: book.link[0] })),
          ...(art.length ? [make('div', { className: 'page wide' }, make('div', {}, ...art.slice(0, half)), make('div', {}, ...art.slice(half), make('small', { textContent: `${book.title} © ${book.author} / ${book.link[0]}` })))] : []), // both pages
          make('div', { className: 'page' }, make('p', {}, go(book.free || book.link, book.free ? `Read the free ${book.free[2] || 'chapters'} on ${book.free[0]}` : `Find it at ${book.link[0]}`))));
      }
    };
    const load = () => {
      [fold, foldTo, end] = [CLOSED, CLOSED, false];
      qTo.copy(REST[way > 0 ? 'left' : 'right']);
      q.copy(qTo);
      assemble();
      single = stage.clientWidth < 620;
      fill();
      resize();
    };
    new ResizeObserver(resize).observe(stage);

    /* Mouse and touch */
    let press = null;
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('a, iframe')) return;
      stage.setPointerCapture(e.pointerId);
      press = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, far: false };
    });
    stage.addEventListener('pointermove', e => {
      if (!press) return;
      if (!press.far && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return;
      press.far = true;
      stage.classList.add('held');
      const rate = 2.8 / Math.min(w, h), dx = (e.clientX - press.px) * rate, dy = (e.clientY - press.py) * rate, by = Math.hypot(dx, dy);
      [press.px, press.py] = [e.clientX, e.clientY];
      if (!by) return;
      const r = new T.Quaternion().setFromAxisAngle(new T.Vector3(dy / by, dx / by, 0), by);
      qTo.premultiply(r).normalize();
      q.premultiply(r).normalize();
      wake();
    });
    const release = e => {
      if (!press) return;
      const { far } = press;
      press = null;
      stage.classList.remove('held');
      if (far) { if (isOpen() && q.angleTo(FLAT) < 0.3) qTo.copy(FLAT); return wake(); }
      if (e.type === 'pointercancel') return;
      const r = stage.getBoundingClientRect();
      if (!isOpen()) return openUp();
      step(e.clientX < r.x + r.width / 2 ? -1 : 1);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('keydown', e => { if (!isOpen() && e.target === stage && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openUp(); } });
    return { load, step };
  };

  addEventListener('message', e => { // from the Google pages
    if (e.origin !== location.origin || !web || e.source !== web.contentWindow) return;
    if (e.data === 'Escape') room.close();
    else model?.step(e.data === 'left' ? -1 : 1);
  });
  room.addEventListener('pointerdown', e => e.stopPropagation()); // no ripples
  room.addEventListener('close', () => { if (room.open) return; visit++; web?.remove(); web = null; from?.focus({ preventScroll: true }); });
  addEventListener('keydown', e => {
    if (!room.open) return;
    if (e.key === 'Escape') e.stopImmediatePropagation();
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') model?.step(1);
    if (e.key === 'ArrowLeft') model?.step(-1);
  }, true);
  addEventListener('hashchange', () => { if (room.open) room.close(); });

  /* ---- Tabs ---- */
  const cards = document.getElementById('tab-pokemon'), panel = root.closest('.panel');
  const tabs = ['Reading', 'Pokémon'].map(textContent => make('button', { type: 'button', textContent })), bar = make('div', { className: 'picks tabs' }, ...tabs);
  const big = matchMedia('(min-width: 1180px)');
  let shown = null, flat = false, placed = null;
  const wide = () => !LITE && !flat && big.matches;
  const choose = books => {
    const across = wide(), was = shown, at = panel.scrollTop;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', !i === books));
    bar.style.display = across ? 'none' : '';
    cards.hidden = books;
    root.hidden = !books && !across;
    if (across !== placed) { placed = across; cards[across ? 'before' : 'after'](root); } // the cards go under the top shelf
    if (!panel.classList.contains('on')) return;
    shown = books;
    if (!books && !across) return;
    const fresh = was === null || !across && !was;
    (ready ||= setup().catch(error => { console.error(error); flat = true; plain(); choose(shown); })).then(() => { if (flat) return; look(!shown && wide()); panel.scrollTop = at; if (fresh && (shown || wide())) play(); }); // the page stays where it was
  };
  const swap = books => { history.replaceState(null, '', books ? '#fun' : '#pokemon'); choose(books); };
  tabs.forEach((b, i) => b.addEventListener('click', () => swap(!i)));
  const follow = () => { if (panel.classList.contains('on')) choose(location.hash !== '#pokemon'); else shown = null; };
  addEventListener('hashchange', follow);
  big.addEventListener('change', follow);
  cards.before(bar);
  root.replaceChildren(shelf);
  root.hidden = true;
  choose(panel.classList.contains('on') && location.hash !== '#pokemon');
  if (!LITE && !navigator.connection?.saveData) (window.requestIdleCallback || (run => setTimeout(run, 1500)))(() => import('./vendor/three.min.js?v=3').then(() => load(1))); // ready before the shelf is opened
})();
