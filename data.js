/* Portfolio copy adapted from James's existing portfolio. See evidence/content-notes.md. */
(function () {
  "use strict";

  const yt = (id, start = 0) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1${start ? `&start=${start}` : ""}`;
  const vi = (id) => `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0&playsinline=1&dnt=1`;
  const ytLink = (id) => `https://www.youtube.com/watch?v=${id}`;
  // Self-hosted masters, re-encoded for the web. See "Self-hosted video" in README.md.
  const hosted = (file) => `https://storage.googleapis.com/jmcshane-portfolio-media/films/${file}`;
  // Film stills shown in a strip under the player, numbered in film order: assets/stills/<id>/NN.webp (1920 wide, or 1280 for loops cut from 1080p sources)
  // with NN-t.webp (480 wide) for the strip. Each entry is the still's alt text. With { clips: true } each still is
  // the first frame of a silent loop, NN-s.mp4 (480 wide) in the strip and NN.mp4 (1280 wide) full size. See "Stills" in README.md.
  const stills = (id, alts, { clips = false } = {}) => alts.map((alt, i) => {
    const base = `assets/stills/${id}/${String(i + 1).padStart(2, "0")}`;
    return { thumb: `${base}-t.webp`, full: `${base}.webp`, alt, ...(clips ? { clip: `${base}-s.mp4`, clipFull: `${base}.mp4` } : {}) };
  });
  const film = (data) => ({ role: "Cinematography", preview: null, ...data });
  const campaign = (data) => ({ embed: null, preview: null, details: [], ...data });
  const project = (data) => ({ role: "Design & development", details: [], stack: [], links: [], url: null, ...data });
  // Photography, in James's order, in assets/photos/: NN.webp (2048 on the long side, WebP quality 82) full size and
  // NN-t.webp (960 on the long side, quality 76) in the grid. Each entry is [width, height, alt] of the full-size file.
  // See "Photography" in README.md.
  const photos = (list) => list.map(([w, h, alt], i) => {
    const base = `assets/photos/${String(i + 1).padStart(2, "0")}`;
    return { thumb: `${base}-t.webp`, full: `${base}.webp`, w, h, alt };
  });

  window.PORTFOLIO = {
    reel: film({
      id: "showreel", title: "Cinematography Showreel", client: "James McShane", category: "Showreel",
      description: "A selection of moments from my work behind the camera.",
      image: "assets/images/showreel.webp",
      video: hosted("showreel-1080p-v1.mp4"), embed: null, url: null
    }),

    films: [
      film({
        id: "eternal-sunshine-tour", title: "The Eternal Sunshine Tour", client: "Peacock", category: "Concert film / Documentary",
        role: "Documentary Cinematographer",
        description: "Peacock's two-part event: the concert film and a documentary on the making of the tour.",
        image: "assets/images/eternal-sunshine-tour.webp", embed: yt("5i9ijB3s0nk"), url: ytLink("5i9ijB3s0nk"),
        stillsLabel: "From the documentary",
        stills: stills("eternal-sunshine-tour", [
          "Ariana Grande sits on a green couch in the rehearsal hall, eyes closed, singing into a microphone",
          "From above, Ariana Grande sings on the rehearsal stairs, one hand on the rail",
          "Ariana Grande in a headband and black sweater, mid-conversation at rehearsal",
          "Ariana Grande in profile at rehearsal, in a headband and scrunchie",
          "Choreographer Will Loftis hugs Ariana Grande at a rehearsal table",
          "Dancers run choreography on the rehearsal floor beside the tour's catwalk stage",
          "Ariana Grande listens across a table, fingers at her lips, as a collaborator talks",
          "Ariana Grande rehearses with a microphone, framed through a gap with her reflection beside her",
          "Dancers rehearse in a dark hall against a wall of glittering silver panels",
          "Ariana Grande in a cap and work jacket at a diner booth",
          "Ariana Grande smiles up from a diner booth, holding a coffee mug",
          "Ariana Grande, hand over her mouth, watches playback at the monitors with the crew",
          "Ariana Grande kneels on the rehearsal stage, singing, the hall's wooden stairs behind her",
          "Ariana Grande at a keyboard on a pink-lit rehearsal stage",
          "Wardrobe designer Law Roach kneels and takes Ariana Grande's hand at a fitting in a beaded black dress",
          "Ariana Grande is fitted in a silver sequined dress",
          "Ariana Grande in profile in a beaded black gown at a fitting",
          "Ariana Grande crouches in a white floral gown, seen through a gap in fitting-room curtains",
          "Ariana Grande is laced into a black strapless dress during a fitting",
          "Ariana Grande in a cream lace dress and red-soled boots, seen between fitting-room curtains",
          "Ariana Grande laughs on set in a cream blouse",
          "Ariana Grande, eyes closed, in a long hug at rehearsal",
          "Ariana Grande raises an arm to wave across a rehearsal hall",
          "The costume team fits a dancer's top with clear wrap",
          "Ariana Grande, in glasses, feeds a treat to her dog on the couch",
          "Ariana Grande on a phone call at a bathroom mirror, in glasses and a cat sweatshirt",
          "Ariana Grande and a collaborator sit on the floor, reflected in a dressing-room mirror",
          "Ariana Grande, hand at her mouth, watching in the dressing-room mirror",
          "Ariana Grande in a pink cardigan, mid-sentence, with her team reflected in a mirror behind her",
          "Ariana Grande on a couch in a petal hoodie, looking up as she talks",
          "Ariana Grande sits on the stage edge singing into a microphone, purple light below",
          "Ariana Grande sits on the floor applying lotion beside a red bag with her name on it",
          "Ariana Grande rehearses choreography with dancers in a gym",
          "Ariana Grande and dancers mark choreography in the rehearsal gym",
          "A choreographer spreads his arms as dancers huddle",
          "A choreographer directs dancers posed across the gym floor",
          "Ariana Grande and the dancers sit on the floor, listening to a choreographer",
          "The dancers and Ariana Grande sit facing a choreographer, a wider view",
          "Dancers' silhouettes on a backlit curtain during a stage rehearsal",
          "Ariana Grande wipes her eyes, sitting under a lamp",
          "A choreographer in a white cap smiles, in-ear monitors around his neck",
          "Ariana Grande, seen from behind, looks down the catwalk across an empty arena",
          "Ariana Grande lies on the stage floor as a choreographer leans over her, a red laser line beside them",
          "Ariana Grande, in a white dress, holds a girl's hand on a misty set as the crew watches",
          "Ariana Grande talks with a friend on a pink-lit bed set",
          "Ariana Grande points to costume sketches on a fitting board",
          "A member of the team, hood up, laughs on a call",
          "Ariana Grande in a black lace dress, walking into her dressing room",
          "Ariana Grande under purple stage light, in a lace choker",
          "From high in the stands, the arena lights go down until Ariana Grande stands alone in a spotlight on the catwalk",
          "Ariana Grande kneels on stage in a white gown, singing into the dark arena",
          "The arena from the floor, the stage rig and its round screens lit",
          "Ariana Grande, in a white dress, smiles holding a mug backstage",
          "Ariana Grande gives a thumbs up in a white dress, a cup in her hand, beside the empty arena seats",
          "Ariana Grande talks from a couch in a meeting, a collaborator listening beside her",
          "A collaborator in a cap describes a shot with both hands",
          "A collaborator in a cap laughs from an armchair",
          "On the flooded dentist's-office set, Ariana Grande high-fives a crew member from the chair",
          "Ariana Grande greets a beaming security guard in the backstage hallway",
          "Ariana Grande and a security guard bump fists in the hallway",
          "Ariana Grande, in a bucket hat, talks with a guest in her dressing room",
          "Ariana Grande walks backstage with her crew after the show",
          "Ariana Grande and the team stack hands before the show, laughing",
          "Ariana Grande, in a black lace show costume, smiles under the stairs backstage"
        ], { clips: true })
      }),
      film({
        id: "krishnas", title: "Krishnas: Gurus. Karma. Murder.", client: "Peacock", category: "Documentary",
        role: "Cinematographer",
        description: "Peacock's documentary series on the Hare Krishna movement in America and the racketeering and murder investigations that followed.",
        image: "assets/images/krishnas.webp", embed: yt("bmZDCsoBb20"), url: ytLink("bmZDCsoBb20"),
        stillsLabel: "From the trailer",
        stills: stills("krishnas", [
          "A man seen from behind, facing the trees",
          "An old man, close",
          "A man touches his forehead, prayer beads in hand",
          "An interview by a fireplace",
          "A young devotee",
          "In a car at night",
          "A woman interviewed at home",
          "A woman interviewed, close"
        ], { clips: true })
      }),
      film({
        id: "khalid-nah", title: "Nah", client: "Khalid", category: "Music video",
        role: "Creative Producer & VR Cinematographer",
        description: "Khalid's music brought into an immersive, spatial world.",
        image: "assets/images/khalid-nah.webp", video: hosted("khalid-nah-1080p-v1.mp4"), embed: null, url: null,
        // The VR180 cut plays in a look-around player; the flat video above is its fallback without WebGL.
        vr: { src: hosted("khalid-nah-vr180-v1.mp4"), fov: [180, 180] },
        links: [{ label: "Watch in VR on YouTube", url: ytLink("8RtgEpz_wa8") }],
        stillsLabel: "From the video",
        stills: stills("khalid-nah", [
          "A man in a red beanie on the phone, the receiver at his ear",
          "A cocktail glass on one side of the frame, a man on the phone on the other",
          "A man in a brown jacket in a warm-lit room",
          "A dancer close to the camera beside a chain-link fence, a man in denim beyond",
          "A man in denim standing in a parking lot at night",
          "A guitar played in a red-lit room"
        ], { clips: true })
      }),
      film({
        id: "pj-morton", title: "Bring It On Home to Me", client: "PJ Morton", category: "Music video",
        role: "Director and Cinematographer",
        description: "PJ Morton with BJ The Chicago Kid, Kenyon Dixon and Charlie Bereal, for Morton Records.",
        image: "assets/images/pj-morton.webp",
        video: hosted("pj-morton-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the video",
        stills: stills("pj-morton", [
          "Five men in suits in a motel room, light from the window",
          "A singer in a maroon suit, eyes closed",
          "The singer in the maroon suit by the bed",
          "A guitar, close, as it is played",
          "A singer in a durag and glasses",
          "The whole motel room, the group singing",
          "A singer bent low by the bed",
          "The group in the motel room as the song builds",
          "A hand raised as the song ends"
        ], { clips: true })
      }),
      film({
        id: "paralyzed-by-hope", title: "Paralyzed by Hope: The Maria Bamford Story", client: "Netflix", category: "Documentary",
        role: "Additional Cinematography",
        description: "A Netflix documentary on Maria Bamford and the mental health journey behind her comedy.",
        image: "assets/images/paralyzed-by-hope.webp", embed: yt("36ZEt48kU7k"), url: ytLink("36ZEt48kU7k"),
        stillsLabel: "From the trailer",
        stills: stills("paralyzed-by-hope", [
          "Two people sort a stack of books on the couch",
          "A man in profile by a sunlit window",
          "An interview in front of bookshelves, hands raised",
          "An interview in a cap and a patterned jacket",
          "At the conference podium, gesturing"
        ], { clips: true })
      }),
      film({
        id: "chasing-happiness", title: "Chasing Happiness", client: "Amazon Prime Video", category: "Documentary",
        role: "Additional Cinematography / Camera Operator",
        description: "The Jonas Brothers' Prime Video documentary on their breakup and reunion.",
        image: "assets/images/chasing-happiness.webp", embed: yt("BSToRSpV94E"), url: ytLink("BSToRSpV94E"),
        stillsLabel: "From the video",
        stills: stills("chasing-happiness", [
          "Seated by tall windows over the city",
          "An interview in a dark room, city lights behind",
          "A close interview, chin on hand",
          "Three brothers walking through steam by the harbor",
          "Riding in the car, a hand at his mouth",
          "Riding in a convertible at night",
          "Three on a bench at night, streetlights behind",
          "An interview by a neon-lit bar"
        ], { clips: true })
      }),
      film({
        id: "dancing-with-the-devil", title: "Dancing with the Devil", client: "YouTube Originals", category: "Documentary",
        role: "Additional Cinematography / Camera Operator",
        description: "Demi Lovato's YouTube Originals docuseries about her 2018 overdose and recovery.",
        image: "assets/images/dancing-with-the-devil.webp", embed: yt("jTiiD8L811w"), url: ytLink("jTiiD8L811w"),
        stillsLabel: "From the trailer",
        stills: stills("dancing-with-the-devil", [
          "Seated in a satin shirt by an arched window",
          "Laughing mid-interview in a floral shirt",
          "A couple on a navy sofa below a staircase",
          "An interview with blue hair between two plants",
          "An interview in red sunglasses and a sequined jacket",
          "An interview in overalls in a bright room"
        ], { clips: true })
      }),
      film({
        id: "simply-complicated", title: "Simply Complicated", client: "YouTube Originals", category: "Documentary",
        role: "Additional Cinematography / Camera Operator",
        description: "Demi Lovato's 2017 YouTube Originals documentary.",
        image: "assets/images/simply-complicated.webp", embed: yt("ZWTlL_w8cRA"), url: ytLink("ZWTlL_w8cRA")
      }),
      film({
        id: "paris-2024", title: "Paris 2024 Closing Ceremony", client: "LA28", category: "Live event",
        role: "Aerial & Action Cinematographer / Technical Producer",
        description: "The Olympic handover from Paris to Los Angeles, featuring Tom Cruise.",
        image: "assets/images/paris-2024.webp", embed: yt("REVLVw3L5B4"), url: ytLink("REVLVw3L5B4"),
        stillsLabel: "From the film",
        stills: stills("paris-2024", [
          "A motorcycle carrying the Olympic flag across the tarmac at night",
          "The rider inside the plane",
          "A skydiver falls through a clear sky",
          "Landing in the hills, close",
          "Running down a grassy hillside",
          "The Olympic flag streams from a mountain bike"
        ], { clips: true })
      }),
      film({
        id: "nick-jonas-last-year-was-complicated", title: "Last Year Was Complicated", client: "Nick Jonas", category: "Documentary",
        role: "Director / Additional Cinematography / Camera Operator",
        description: "Episode seven of Nick Jonas's 2016 docuseries for his album Last Year Was Complicated.",
        image: "assets/images/nick-jonas-last-year-was-complicated-preview.webp?v=20261209u", embed: yt("4I5DWl_zqBw"), url: ytLink("4I5DWl_zqBw"),
        stillsLabel: "From the episode",
        stills: stills("nick-jonas-last-year-was-complicated", [
          "A paintball field from above, smoke drifting",
          "A paintball player running past a bunker",
          "An interview in a barn",
          "Hands clasped in a dark room",
          "Hands together over a tour shirt",
          "Backstage with an in-ear monitor",
          "Backstage, a man in a cap with his arm around a friend",
          "The driver in sunglasses, close",
          "A mountain from the road",
          "A steam train at the tracks",
          "In sunglasses by the railroad tracks",
          "Orange sunglasses against a desert hill",
          "Looking down the hillside in orange sunglasses",
          "A silhouette against a wall of flames",
          "Arms out in a golden field",
          "At the mic, an empty stadium beyond",
          "Grinning by an orange wall",
          "Behind the drummer, the stage beyond",
          "Smiling on the lake shore"
        ], { clips: true })
      }),
      film({
        id: "sins-of-the-amish", title: "Sins of the Amish", client: "Peacock", category: "Documentary",
        role: "Additional Cinematography",
        description: "Peacock's documentary series on survivors of abuse in Amish communities.",
        image: "assets/images/sins-of-the-amish.webp?v=20261214b", embed: yt("CQVglFZ-HZ0"), url: ytLink("CQVglFZ-HZ0"),
        stillsLabel: "From the trailer",
        stills: stills("sins-of-the-amish", [
          "A shadow crossing a brick path",
          "An interview, curly hair, soft window light",
          "An interview, red hair, close",
          "A judge in robes in his study",
          "A silhouette by an open door",
          "Two police officers walking a hallway",
          "An interview at home, red hair, wide",
          "Standing among autumn trees"
        ], { clips: true })
      }),
      film({
        id: "king-of-the-con", title: "King of the Con", client: "discovery+", category: "Documentary",
        role: "Cinematographer, Episode 2 / Camera Operator, Episodes 1 & 3",
        description: "A three-part discovery+ documentary series on Barry Minkow, the con man who reinvented himself as a pastor and fraud investigator, with one of his first interviews about his crimes.",
        image: "assets/images/king-of-the-con.webp?v=20261208l",
        links: [{ label: "Watch the trailer on IMDb", url: "https://www.imdb.com/title/tt16452470/" }]
      }),
      film({
        id: "fila-fusion", title: "Fila Fusion", client: "Fila", category: "Commercial",
        role: "Cinematographer / Editor",
        description: "A Fila Fusion spot directed by Tim Georgeson, shot on New York rooftops.",
        image: "assets/images/fila-fusion.webp",
        video: hosted("fila-fusion-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the film",
        stills: stills("fila-fusion", [
          "Two silhouettes against a bright sky",
          "Two people on a rooftop, seen from below",
          "A Fila headband, a tower rising behind",
          "Fists raised against the clouds",
          "A woman in denim against corrugated metal",
          "A woman seen from below against a wall in colored light",
          "A night skyline, a figure in red at the edge of frame"
        ], { clips: true })
      }),
      film({
        id: "pike-county", title: "Pike County", client: "Pollywog Films", category: "Short film",
        role: "Cinematographer",
        description: "A narrative short based on a true story, set in Pike County, Kentucky, at the heart of the opioid epidemic.",
        image: "assets/images/pike-county.webp?v=20261208l",
        embed: vi("263682306"), url: "https://vimeo.com/263682306"
      }),
      film({
        id: "the-big-empty", title: "The Big Empty", client: "", category: "Documentary",
        role: "Cinematographer",
        description: "A documentary on Bitcoin mining in rural Texas, produced in cooperation with Galaxy Digital.",
        image: "assets/images/the-big-empty.webp", embed: yt("pGUj6jV1UOc"), url: ytLink("pGUj6jV1UOc"),
        stillsLabel: "From the documentary",
        stills: stills("the-big-empty", [
          "The mining facility from above",
          "Two silhouettes in a doorway, power lines beyond",
          "A cart in a doorway, the plains beyond",
          "An American flag against the clouds",
          "A kid on a pony in the parade",
          "A rider heading down Main Street",
          "A man in a cowboy hat crossing an empty street",
          "A man holding a rooster in the yard",
          "A rider in a corral, the sun flaring",
          "An orange house, people on the porch"
        ], { clips: true })
      }),
      film({
        id: "the-green", title: "The Green", client: "", category: "Short film",
        role: "Cinematographer",
        description: "The official teaser for The Green.",
        image: "assets/images/the-green.webp",
        video: hosted("the-green-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the teaser",
        stills: stills("the-green", [
          "A golfer at the edge of the trees",
          "A golfer lit against the night",
          "A man in a floral shirt at a workbench",
          "A man sitting in the dark by a truck",
          "A man in a vest moves through a dark panelled room",
          "A golfer, close, gritting his teeth",
          "A hooded figure in a green-lit pump room"
        ], { clips: true })
      }),
      film({
        id: "charlie-cheddars", title: "Charlie Cheddar's", client: "", category: "Short film",
        role: "Cinematographer",
        description: "A narrative short directed by Charles Taylor Goubeaud.",
        image: "assets/images/charlie-cheddars.webp",
        video: hosted("charlie-cheddars-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the film",
        stills: stills("charlie-cheddars", [
          "A skater rolls past a blue checkered wall",
          "Two men talk in the front seats of a car",
          "A teal station wagon in the lot outside Charlie Cheddar's",
          "The driver tells a story, one hand raised",
          "Smoke drifts past the passenger in the car",
          "The driver stares ahead, close",
          "Through a gate to the loading dock behind the restaurant",
          "Two men face each other by the gate",
          "A rat mascot and a kid in a helmet watch a van drive away down the alley",
          "A kid in a bike helmet and glasses",
          "The kid in the helmet gives a small smile"
        ], { clips: true })
      }),
      film({
        id: "ariana-grande", title: "hate that i made you love me", client: "Ariana Grande", category: "Music video / BTS",
        role: "Behind-the-scenes cinematography",
        description: "Behind the scenes of Ariana Grande's music video.",
        image: "assets/images/ariana-grande.webp?v=20261207i", video: hosted("ariana-grande-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the video",
        stills: stills("ariana-grande", [
          "A woman in a white blouse laughing in the diner set",
          "A car in fog on a soundstage, a camera crane above",
          "The crew crowds the playback monitor, one woman's hand over her mouth",
          "A camera rig in the diner set",
          "Laughing in a cap and jacket in a diner booth, a mug in hand",
          "A woman in a yellow dress in a wrecked room on set",
          "Fire on the set, crew watching",
          "Headlights in the fog on a night set"
        ], { clips: true })
      }),
      film({
        id: "a-matter-of-time", title: "A Matter of Time", client: "BRKLY Media", category: "Documentary",
        role: "Cinematographer",
        description: "Burney is 94 and doesn't want to leave his condo. Sandy is 81 and feeling isolated. Aging is tough, and these two seniors in St. Louis have some hard decisions to make.",
        image: "assets/images/a-matter-of-time.webp?v=20261209p",
        // The Vimeo cut is password protected and James chose to show the password (2026-12-09). It is not embedded:
        // inside another site's page Vimeo's password check fails in Brave and Safari, which block the cookies it needs.
        url: "https://vimeo.com/953188540", password: "AMOT2025",
        links: [{ label: "Watch on Vimeo", url: "https://vimeo.com/953188540" }, { label: "See it on IMDb", url: "https://www.imdb.com/title/tt35729617/" }]
      }),
      film({
        id: "behr-to-diy-for", title: "Behr To DIY For", client: "The Home Depot", category: "Commercial / Branded series",
        role: "Cinematographer",
        description: "BEHR's To DIY For, the first social-media-led DIY competition show: top TikTok DIY creators compete for the title of BEHR's Ultimate DIYer, with weekly winners chosen by fan votes.",
        details: [["Award", "Shorty Awards, Bronze Honor in Branded Series"]],
        image: "assets/images/behr-to-diy-for.webp?v=20261209h",
        links: [{ label: "Watch on TikTok", url: "https://www.tiktok.com/@behr/video/7395240867407170858" }]
      }),
      film({
        id: "uspa-spring", title: "Spring", client: "U.S. Polo Assn.", category: "Commercial",
        role: "Cinematographer",
        description: "A spring campaign spot for U.S. Polo Assn.",
        image: "assets/images/uspa-spring.webp",
        video: hosted("uspa-spring-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the film",
        stills: stills("uspa-spring", [
          "A model in a blue shirt by a lifeguard tower",
          "A model reaching into bare branches",
          "A model in a yellow sweater under palm trees",
          "A model in a navy cardigan by the trees",
          "A model in a black polo, a lawn behind",
          "A model in a pink shirt on a balcony"
        ], { clips: true })
      }),
      film({
        id: "cade-warning-sign", title: "CADE: Warning Sign", client: "Spinnin' Records", category: "Music video",
        role: "Cinematographer",
        description: "CADE's official music video for Warning Sign, released by Spinnin' Records in 2018.",
        image: "assets/images/cade-warning-sign-preview.webp?v=20261209x", embed: yt("2r6-kOCPdwk"), url: ytLink("2r6-kOCPdwk"),
        stillsLabel: "From the video",
        stills: stills("cade-warning-sign", [
          "A couple leans on a convertible beside a desert highway, dust rising",
          "The convertible shrinks down an empty desert highway",
          "From above, a man in an orange jacket drives the convertible",
          "A hand on the steering wheel, the desert road ahead",
          "He drives in an orange jacket, her sunglasses in the foreground",
          "The couple lying on a bed in a sunlit motel room",
          "Sunlight across the couple on the motel bed",
          "A couple under the casino lights",
          "A man on the phone in a green hallway, another facing him",
          "A woman walks the motel walkway at night",
          "The convertible at dusk, a man standing in it, mountains behind",
          "A man's face in the rear-view mirror"
        ], { clips: true })
      }),
      film({
        id: "bh-x-google", title: "B&H x Google", client: "Google", category: "Commercial",
        role: "Cinematographer",
        description: "A 30-second B&H spot for Google Home and the Google Assistant, with photographer Peter Hurley.",
        image: "assets/images/bh-x-google-preview.webp?v=20261209x",
        video: hosted("bh-x-google-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the spot",
        stills: stills("bh-x-google", [
          "A man at a desk, mid-question",
          "A portrait session in the studio",
          "A Google Home on a desk",
          "Peter Hurley shooting, close",
          "Two people at an iMac with a Google Home",
          "A man asleep at his desk"
        ], { clips: true })
      }),
      film({
        id: "nfl-huddle-for-100", title: "NFL Huddle for 100", client: "NFL Network", category: "Documentary",
        role: "Cinematographer",
        description: "NFL legends, players and rookies give back across Nashville during the 2019 NFL Draft, from packing meals to visiting schools.",
        image: "assets/images/nfl-huddle-for-100-preview.webp?v=20261209h", embed: yt("41-82Ku2_vo"), url: ytLink("41-82Ku2_vo"),
        stillsLabel: "From the film",
        stills: stills("nfl-huddle-for-100", [
          "Face-painted fans at the Draft",
          "A fan seen through a Titans helmet",
          "Nashville at dusk, the bridge over the river",
          "A man in profile, the Nashville skyline behind",
          "Two men talking on the field in the empty stadium",
          "Laughing together on the bus",
          "A girl grinning in a classroom",
          "Two girls smiling",
          "A player points at the camera by the bus"
        ], { clips: true })
      }),
      film({
        id: "no-looking-back", title: "No Looking Back", client: "Dos", category: "Music video",
        role: "Cinematographer",
        description: "Music video for Dos, directed by Tabiyus.",
        image: "assets/images/no-looking-back-preview.webp",
        video: hosted("no-looking-back-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the video",
        stills: stills("no-looking-back", [
          "Two young men in white shirts walking, a woman behind them",
          "A woman alone on a desert road, dust rising",
          "A white car inside a glowing red grid",
          "The car and two figures in the glowing grid",
          "A woman in pink light",
          "Three silhouettes against a red wall",
          "A young man close in the pink grid",
          "Two dancers point across the red room",
          "Two young men at dusk in the hills",
          "A couple together, close",
          "A woman winks",
          "A keytar player in smoke and headlights"
        ], { clips: true })
      }),
      film({
        id: "not-ur-girl", title: "Not Ur Girl", client: "G2G", category: "Music video",
        role: "Cinematographer",
        description: "Music video for G2G, directed by Logan Shroyer.",
        image: "assets/images/not-ur-girl-preview.webp",
        video: hosted("not-ur-girl-1080p-v1.mp4"), embed: null, url: null,
        stillsLabel: "From the video",
        stills: stills("not-ur-girl", [
          "Glitter and blue light on a woman's face",
          "A woman in sunglasses on a lounger",
          "A dancer on the stage under the lights",
          "A woman on a lounger, shocked",
          "Three women on a boat with red cups",
          "Women in a doorway in blue light",
          "A man drenched in blue light",
          "A woman by candlelight at dusk",
          "Friends around a fire pit at dusk"
        ], { clips: true })
      }),
      film({
        id: "the-code-moments", title: "Moments", client: "The Code", category: "Music video",
        role: "Cinematographer",
        description: "Music video for The Code.",
        image: "assets/images/the-code-moments.webp", embed: yt("uudqRE1bdYY"), url: ytLink("uudqRE1bdYY"),
        stillsLabel: "From the video",
        stills: stills("the-code-moments", [
          "A dancer reaching toward the floor",
          "A dancer, close, face in shadow",
          "Rings of light across a dancer",
          "A dancer's silhouette in a flare of light",
          "A dancer's silhouette in blue light",
          "A dancer with arms out in a warm room",
          "A dancer standing alone in a warm room"
        ], { clips: true })
      }),
      film({
        id: "prps-autumn", title: "PRPS Autumn", client: "PRPS", category: "Commercial",
        role: "Cinematographer / Editor",
        description: "PRPS's autumn campaign film, shot around New York, with creative direction by Tim Georgeson.",
        image: "assets/images/prps-autumn-preview.webp?v=20261209w",
        embed: vi("287895355"), url: "https://vimeo.com/287895355"
      }),
      film({
        id: "ilan-rubin", title: "Studio 606", client: "Ilan Rubin", category: "Session film",
        role: "Cinematographer",
        description: "A Lauten Audio session film with Ilan Rubin at Studio 606, featuring Darrell Thorp and Johan Svala.",
        image: "assets/images/ilan-rubin.webp", embed: yt("rx6Pf3LITbI", 1430), url: "https://www.youtube.com/watch?v=rx6Pf3LITbI&t=1430s",
        stillsLabel: "From the session",
        stills: stills("ilan-rubin", [
          "A drummer playing, hair flying",
          "The drum kit set up in Studio 606",
          "A drummer playing, the console behind",
          "A drummer's hair flying over the kit",
          "A drum tech smiling, a stick in hand",
          "Laughing together at the mixing console"
        ], { clips: true })
      }),
      film({
        id: "with-interest", title: "With Interest", client: "", category: "Short film",
        role: "Cinematographer",
        description: "A comedy short written and directed by Aaron Dominguez, about a small-time mob debt collector who wants to do stand-up.",
        image: "assets/images/with-interest.webp"
      }),
      film({
        id: "joey-waronker", title: "At Home with Joey Waronker", client: "Lauten Audio", category: "Session film",
        role: "Cinematographer",
        description: "Lauten Audio at home with Joey Waronker, drummer for Beck, Roger Waters and R.E.M., tracking drums in his Los Angeles home studio.",
        image: "assets/images/joey-waronker-preview.webp?v=20261209h", embed: yt("H1oho38jmGk"), url: ytLink("H1oho38jmGk"),
        stillsLabel: "From the film",
        stills: stills("joey-waronker", [
          "Joey Waronker at a red drum",
          "An Altoids tin on a snare drum",
          "Hands setting a microphone on a drum",
          "Joey Waronker playing in the booth",
          "Joey Waronker by the mixing desk",
          "Joey Waronker in the garden, close"
        ], { clips: true })
      }),
      film({
        id: "esc", title: "ESC", client: "", category: "Short film",
        role: "Cinematographer",
        description: "With only 24 hours to prevent a mass shooting from happening, a woman fights for redemption and survival against the notorious hate group she accidentally created.",
        image: "assets/images/esc.webp?v=20261209i",
        links: [{ label: "See it on IMDb", url: "https://www.imdb.com/title/tt29844510/" }]
      }),
    ],

    campaigns: [
      campaign({
        id: "apple-iphone", title: "Shot on iPhone: Film Techniques", client: "Apple / Black Coffee", category: "Commercial campaign",
        role: "Creative Direction & Technical Direction",
        description: "Cinematic lighting and deliberate camera movement, explored through the iPhone camera.",
        image: "assets/images/apple-iphone.webp",
        url: "https://www.blackcoff.ee/#/apple-iphone-1/",
        details: ["Commercial and digital series", "Production: Black Coffee Productions", "Lighting, camera movement, and practical film techniques"]
      }),
      campaign({
        id: "swarovski-ariana", title: "Ariana Grande Capsule Collection", client: "Swarovski", category: "Fashion campaign",
        role: "Art Direction",
        description: "Jewelry, candy-colored sets, and a playful world built around Ariana Grande.",
        image: "assets/images/swarovski-ariana.webp", url: ytLink("fOgAI_gHr_U"),
        details: ["Global summer campaign", "Capsule collection launch", "Art direction"]
      }),
      campaign({
        id: "khalid-xr", title: "Nah: Immersive VR", client: "Google / Samsung", category: "Spatial experience",
        role: "Creative Producer & VR Cinematographer",
        description: "An immersive music experience joining spatial cinematography with custom tools for reviewing stereoscopic footage.",
        image: "assets/images/khalid-xr.webp", url: ytLink("8RtgEpz_wa8"),
        details: ["Music experience featuring Khalid", "Creative production and VR cinematography", "VR Live-View tooling for in-headset review"]
      }),
      campaign({
        id: "johnnie-walker", title: "Jingle Bells", client: "Johnnie Walker", category: "Holiday campaign",
        role: "Creative Director",
        description: "Tabletop drinks photography meets festive light and movement.",
        image: "assets/images/johnnie-walker.webp", url: "https://www.unreasonablestudios.com/johnny-walker-jingle-bells",
        details: ["Diageo / Unreasonable Studios", "Holiday broadcast campaign"]
      }),
      campaign({
        id: "vans-off-the-wall", title: "Off The Wall", client: "Vans", category: "Brand campaign",
        role: "Creative Director",
        description: "Skate motion, expressive framing, and the energy of street culture.",
        image: "assets/images/vans-off-the-wall.webp", url: "https://www.unreasonablestudios.com/vans-off-the-wall",
        details: ["Unreasonable Studios", "Skate and street culture campaign"]
      }),
      campaign({
        id: "dont-mess-with-texas", title: "Don't Mess With Texas", client: "TxDOT / Black Coffee", category: "Broadcast campaign",
        role: "Art Direction",
        description: "Ethan Hawke, Texas iconography, and a little deadpan humor.",
        image: "assets/images/dont-mess-with-texas.webp",
        url: "https://www.blackcoff.ee/#/dmwtethanhawke/", details: ["Featuring Ethan Hawke", "60-second broadcast campaign"]
      }),
      campaign({
        id: "don-julio", title: "Heritage Campaign", client: "Don Julio", category: "Spirits campaign",
        role: "Creative Director",
        description: "Warm earth tones and tactile imagery drawn from blue agave heritage.",
        image: "assets/images/don-julio.webp", url: "https://www.unreasonablestudios.com/don-julio",
        details: ["Diageo / Unreasonable Studios", "Luxury spirits campaign"]
      }),
      campaign({
        id: "ed-sheeran", title: "Mathematics Tour", client: "Ed Sheeran", category: "Tour visuals",
        role: "Visual Producer",
        description: "Promotional creative and screen visuals for a stadium stage seen from every angle.",
        image: "assets/images/ed-sheeran.webp",
        url: "https://www.blackcoff.ee/#/ed-sheeran/", details: ["Black Coffee", "Stadium tour visual package", "Circular, 360-degree stage geometry"]
      }),
      campaign({
        id: "blink-182", title: "Tour Checkup", client: "Blink-182", category: "Tour promo",
        role: "Creative Direction",
        description: "Travis Barker in a tour announcement with clinical satire and pop-punk irreverence.",
        image: "assets/images/blink-182.webp",
        url: "https://www.blackcoff.ee/#/blink-182/", details: ["Live Nation / GTC", "Tour announcement promo"]
      }),
      campaign({
        id: "tidal-brooklyn", title: "Tidal X Brooklyn", client: "Tidal / Roc Nation", category: "Concert campaign",
        role: "Visual Producer",
        description: "Visual identity and commercial integration for an arena benefit concert.",
        image: "assets/images/tidal-brooklyn.webp",
        url: "https://www.blackcoff.ee/#/tidal-x-brooklyn/", details: ["Barclays Center", "Concert visual campaign"]
      }),
      campaign({
        id: "olympic-handover", title: "Paris to LA28", client: "IOC / NBC / LA28", category: "Global broadcast",
        role: "Aerial & Action Cinematographer / Technical Producer",
        description: "Action photography and technical production for the Olympic handover featuring Tom Cruise.",
        image: "assets/images/olympic-handover.webp", url: ytLink("REVLVw3L5B4"),
        details: ["Paris 2024 Closing Ceremony", "Aerial and action camera work", "Technical production"]
      })
    ],

    projects: [
      project({
        id: "somnora", title: "Somnora", category: "Personal AI companion", role: "Founder, design & development", status: "App Store",
        description: "A companion for nights and the days they shape. Dreams, mood, sleep, and reflection come together in an ongoing conversation with Nora.",
        image: "assets/images/somnora.webp", url: "https://somnora.app/",
        links: [{ label: "Visit Somnora", url: "https://somnora.app/" }],
        details: ["Memory with inspectable sources", "Read-only HealthKit context", "Consent before optional actions", "iPhone and Apple Watch"],
        stack: ["SwiftUI", "HealthKit", "Cloud Run"]
      }),
      project({
        id: "manifold", title: "Manifold", category: "GPU orchestration", status: "Open source",
        description: "A local cockpit for cloud GPUs. Launch machines, run durable jobs, serve models, and bring the work home before shutting things down.",
        image: "assets/images/manifold.svg", url: "https://github.com/Somnora/Manifold",
        links: [{ label: "GitHub", url: "https://github.com/Somnora/Manifold" }],
        details: ["Shared controls for dashboard, desktop, and agents", "Budget and concurrency limits", "Durable jobs and output recovery"],
        stack: ["Python", "FastAPI", "Next.js", "Tauri"]
      }),
      project({
        id: "agentic", title: "Agentic", category: "Agent-native commerce", status: "Research / working title",
        description: "Product discovery that keeps its evidence visible. Merchant publishing and a separate WebMCP research demo explore how people and agents can understand an offer.",
        image: "assets/images/agentic.webp", url: "https://agentic-webmcp.somnora.workers.dev/",
        links: [{ label: "Research demo", url: "https://agentic-webmcp.somnora.workers.dev/" }, { label: "GitHub", url: "https://github.com/Somnora/agentic-webmcp" }],
        details: ["Merchant-authorized Shopify publishing", "Separate public WebMCP research build", "Field-level sources and freshness", "Human-controlled merchant handoff"],
        stack: ["TypeScript", "Cloudflare Workers", "Shopify", "WebMCP"]
      }),
      project({
        id: "callsheet-companion", title: "Callsheet Companion", category: "Tools for film crew", status: "App Store",
        description: "Built around the real rhythm of freelance crew life. Shoot days become invoices, overtime gets calculated, and the paperwork stays with the job.",
        image: "assets/images/callsheet.webp", url: "https://somnora.app/callsheet-companion/",
        links: [{ label: "Product page", url: "https://somnora.app/callsheet-companion/" }],
        details: ["Production, time, rates, and expenses", "Invoices, time cards, and work-history CVs", "Local records and optional CloudKit sync"],
        stack: ["SwiftUI", "SwiftData", "CloudKit"]
      }),
      project({
        id: "setview", title: "SetView", category: "AR previsualization", status: "Open source",
        description: "Find the shot before the crew arrives. Block virtual actors, test lenses, and plan lighting inside the actual location through a headset.",
        image: "assets/images/setview.webp", url: "https://github.com/Somnora/Set-View",
        links: [{ label: "GitHub", url: "https://github.com/Somnora/Set-View" }],
        details: ["Actor blocking and scene timing", "Virtual cameras with filmback and lens controls", "Lighting plans and shot-list exports"],
        stack: ["WebXR", "Three.js", "TypeScript"]
      }),
      project({
        id: "today-in-time", title: "Today In Time", category: "Daily almanac", status: "App Store",
        description: "A handful of sourced stories from this date in history. A small daily reading ritual with room for curiosity, a different tone, and a second look.",
        image: "assets/images/today.webp", url: "https://somnora.app/portfolio/projects/today-in-time/",
        links: [{ label: "Product page", url: "https://somnora.app/portfolio/projects/today-in-time/" }, { label: "GitHub", url: "https://github.com/Somnora/Today" }],
        details: ["Sourced editorial records", "Offline reading and saved stories", "Quizzes and a daily widget"],
        stack: ["SwiftUI", "WidgetKit", "Local JSON"]
      }),
      project({
        id: "homeplate", title: "HomePlate", category: "Friend availability", status: "In development",
        description: "A small signal to your friends: available, maybe, or busy. Add a little context, let it expire, and leave the permanent feed behind.",
        image: "assets/images/homeplate.webp",
        details: ["Friends connected through explicit codes", "Expiring availability posts", "Lightweight waves and notifications"],
        stack: ["SwiftUI", "Firebase", "Firestore"]
      }),
      project({
        id: "cosmo-trader", title: "Cosmo Trader", category: "Astrology & markets", status: "Open source",
        description: "Real market charts with a playful cosmic overlay. Moon phases, zodiac profiles, and retrograde windows are entertainment, never a trading signal.",
        image: "assets/images/cosmo.webp", url: "https://github.com/Somnora/Cosmo-Trader",
        links: [{ label: "GitHub", url: "https://github.com/Somnora/Cosmo-Trader" }],
        details: ["Market data and portfolio tracking", "Deterministic moon phases and transit windows", "Entertainment-only framing; no trade execution"],
        stack: ["SwiftUI", "WidgetKit", "FastAPI", "Firebase"]
      })
    ],

    photos: photos([
      [2048, 1854, "A singer on stage under bright lights, in black and white"],
      [2048, 1380, "Tall canal houses above a yellow houseboat at dusk"],
      [2048, 1418, "Three men in white outfits pose on a rocky point above the ocean"],
      [2048, 1365, "A woman in a black lace top stands backstage, one hand in her hair"],
      [2048, 1366, "A woman tips her head back as smoke drifts above her in a dark room"],
      [2048, 1366, "A woman with long blond hair poses with her hands behind her head"],
      [2048, 1428, "A performer in red stage light sings to the crowd"],
      [2048, 1366, "A singer in silhouette against white stage lights, in black and white"],
      [2048, 1805, "A man in a leopard-print coat stands by a graffiti-covered box on a street corner"],
      [2048, 1366, "A guitarist plays on an empty stage before a show, in black and white"],
      [2048, 1366, "Desert sand rushes past the side of a moving car"],
      [2048, 1366, "A man in a checked head scarf looks into the distance, in black and white"],
      [1367, 2048, "A man in a striped shirt sits on a park bench, one hand on his chest"],
      [2048, 1892, "Runners cross a steel footbridge toward a low sun"],
      [2048, 1366, "A man in a cap and dark coat stands by a red doorway as snow falls"],
      [2048, 1367, "Boys play behind a chain-link fence, in black and white"],
      [2048, 1365, "Teenage boys lean on a fence in hard sunlight, in black and white"],
      [2048, 1536, "Two young boys play against a whitewashed wall, in black and white"],
      [2048, 1367, "A motorcyclist rides down a city street, in black and white"],
      [2048, 1367, "A girl in a pink coat glances back on a shadowed street corner"],
      [2048, 1365, "A man in a long black coat stands outside an ornate shopfront at dusk"],
      [2048, 1365, "Crowds walk a narrow street lined with neon signs at night"],
      [2048, 1365, "A man looks up beneath rows of glowing paper lanterns"],
      [2048, 1365, "A man walks a quiet lane of lit restaurant signs at night"],
      [2048, 1366, "Men in suits wait at a crossing in hazy evening sun"],
      [2048, 1366, "A man in a dark suit stands among parked bicycles below tall buildings, in black and white"],
      [2048, 1366, "People look up at a busy crossing, in black and white"],
      [2048, 1366, "Schoolboys in uniform blur past on a busy street, in black and white"],
      [2048, 1365, "Two people walk down a lamplit lane of old wooden houses at night"],
      [2048, 1365, "A wooden deer statue looks up through dark trees against a blue sky"],
      [2048, 1365, "A child runs across a plaza under strings of red flags"],
      [2048, 1678, "A shadow falls across a red camera-store sign in Japanese"],
      [2048, 1366, "A woman rests her chin on her hand on a crowded train, in black and white"],
      [2048, 1365, "A woman's silhouette behind a rain-spotted pane of glass"],
      [2048, 1365, "People wait beneath the overhang of a modern building"],
      [2048, 1366, "A covered market aisle lined with stalls under a glass roof"],
      [2048, 1366, "Low market sheds beneath a construction crane"],
      [2048, 1365, "A man looks out over a city through a tall window"],
      [2048, 1365, "A red taxi passes a lit billboard at dusk"],
      [1365, 2048, "A woman walks along a narrow city street at dusk"],
      [2048, 1365, "A woman stands before a wall of torn red posters under a fluorescent light"],
      [2048, 1365, "Birds circle over apartment blocks under a grey sky"],
      [2048, 1366, "A vendor sits beneath strings of dried chillies at a spice stall"],
      [2048, 1365, "Two women in wide hats walk an alley toward a bright sun"],
      [2048, 1367, "A ranger in a wide-brimmed hat stands among trees, in black and white"],
      [2048, 1367, "A boy stands beside a lamb and a goat in a field, in black and white"],
      [2048, 1367, "An older man in a white jacket stands outside a wooden house, in black and white"],
      [2048, 1536, "A small child stands in a dirt field, in black and white"],
      [2048, 1367, "A line of people crosses farmland behind an armed ranger, in black and white"],
      [2048, 1367, "A group of boys gathers beside a wooden house, in black and white"],
      [2048, 1367, "A ranger in a green uniform and beret stands in a village"],
      [2048, 1367, "A ranger with a rifle and a backpack walks across a hillside, in black and white"],
      [2048, 1367, "A man sits on rocks in deep forest shade, in black and white"],
      [2048, 1536, "A city skyline across the water at dusk"],
      [2048, 1536, "A man in a grey suit leans back in a band of sunlight against a stone wall"],
      [2048, 1536, "Two men in robes sit and talk beside a stairway"],
      [1536, 2048, "A man in a long robe stands in a sunlit doorway beside a sleeping dog"],
      [2048, 1536, "A woman looks out from the window of a battered white van"],
      [2048, 1536, "Shoppers pass a smoking food stall in a busy market"],
      [2048, 1536, "An older man in a white turban crouches against a wooden door"],
      [1536, 2048, "Men sit in a narrow passage as a black cat crosses"],
      [1536, 2048, "A donkey stands by a wall in front of apartment buildings, in black and white"],
      [1536, 2048, "A man rides a motorcycle cart past a doorway"],
      [1366, 2048, "A lone animal grazes on golden grass below a pointed hill"],
      [1536, 2048, "A lion walks through tall grass below rounded hills, in black and white"],
      [2048, 1536, "Two lions rest in long grass, in black and white"],
      [1536, 2048, "A lion lies in golden grass"],
      [2048, 1366, "A young woman in a white top looks into the camera from a doorway"],
      [2048, 1536, "A figure stands on the sand before the pyramids of Giza"],
      [2048, 1536, "A woman walks past men sitting on parked motorcycles"]
    ])
  };
}());
