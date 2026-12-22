/* CSE 164 / EECS 264 project-area matching quiz.
 *
 * Everything runs in the student's browser; nothing is sent anywhere until the
 * student presses the submit button.
 *
 * To collect responses, make a Google Form with one long-answer question
 * ("Paste your quiz code"), open "Get pre-filled link", type anything into that
 * question, copy the link, and fill in SUBMIT below:
 *   formUrl: the link up to "/viewform"
 *   entry:   the number after "entry." in that link
 * Leave them empty and students are told to copy their code instead.
 */
(function () {
  'use strict';

  var SUBMIT = {
    formUrl: '', // e.g. 'https://docs.google.com/forms/d/e/XXXX/viewform'
    entry: ''    // e.g. '1234567890'
  };

  var STORAGE_KEY = 'cse164-project-quiz-v1';

  // ---------------------------------------------------------------------------
  // Project areas. Keep ids stable: they appear in the submitted code.
  // ---------------------------------------------------------------------------
  var CLUSTERS = {
    human: 'Human-Centered & In-Cabin',
    perc: 'Perception',
    map: 'Mapping, Localization & Campus',
    pred: 'Prediction & Behavior',
    plan: 'Planning, Control & Robotics',
    lang: 'Language & Driving',
    safe: 'Safety, Robustness & Ethics'
  };

  var AREAS = [
    { id: 'dms_att', cluster: 'human', title: 'Driver Attention & Gaze',
      blurb: 'Estimate where the driver is looking and whether their attention is on the driving task.',
      examples: ['Gaze-zone classification from in-cabin video', 'Detecting distraction (phone use, eating, reaching)', 'Comparing face-, eye-, and body-based attention cues'],
      resources: 'DMD, Drive&Act; Unit 11 readings (Ohn-Bar & Trivedi; Martin et al.)',
      grad: 'Model attention as a continuous, uncertain quantity and test how it generalizes across drivers or cameras.' },
    { id: 'dms_take', cluster: 'human', title: 'Takeover Readiness & Control Handoff',
      blurb: 'Predict whether a driver is ready to take back control from automation, and how the handoff should happen.',
      examples: ['Takeover-readiness prediction from hands, feet, and gaze', 'Timing and design of takeover requests', 'Simulator study of handoff behavior'],
      resources: 'Deo et al. (2019); Unit 11 readings',
      grad: 'Propose a new readiness signal or model and evaluate it against existing baselines.' },
    { id: 'dms_state', cluster: 'human', title: 'Driver State: Drowsiness, Impairment & Emotion',
      blurb: 'Detect fatigue, impairment, stress, or emotion from video, audio, or physiological signals.',
      examples: ['Drowsiness detection from blink and head dynamics', 'Multimodal (video + audio) driver-state estimation', 'Stress estimation from wearable signals'],
      resources: 'DMD; physiological-signal datasets; Unit 3 (audio features) and Unit 11',
      grad: 'Fuse modalities with explicit handling of missing or noisy sensors.' },
    { id: 'cabin_pax', cluster: 'human', title: 'Passenger & Occupant Monitoring',
      blurb: 'Understand everyone in the cabin, not just the driver: occupancy, safety, comfort, and interaction.',
      examples: ['Occupancy and child-presence detection', 'Seatbelt and posture monitoring', 'Passenger activity, comfort, or voice interaction in a robotaxi'],
      resources: 'In-cabin video datasets; Unit 11',
      grad: 'Address privacy-preserving sensing or a new occupant-understanding task.' },

    { id: 'p2d', cluster: 'perc', title: '2D Detection & Segmentation in Hard Conditions',
      blurb: 'Make camera perception work at night, in rain and fog, and across cities it was not trained on.',
      examples: ['Detection under adverse weather', 'Domain adaptation between datasets', 'Lightweight segmentation for embedded hardware'],
      resources: 'BDD100K, ACDC, Cityscapes; Unit 4',
      grad: 'Contribute a new adaptation or augmentation method with controlled experiments.' },
    { id: 'p3d', cluster: 'perc', title: '3D Detection & BEV Perception',
      blurb: 'Locate every vehicle, cyclist, and pedestrian in 3D, often in a birds-eye-view representation.',
      examples: ['Train and analyze a 3D detector on nuScenes', 'Camera-only vs. lidar BEV comparison', 'Error analysis by distance, class, and weather'],
      resources: 'nuScenes, Argoverse 2; mmdetection3d; CenterPoint, BEVFormer (Unit 5)',
      grad: 'Extend a BEV model (temporal, efficiency, or new head) and beat a baseline.' },
    { id: 'fusion', cluster: 'perc', title: 'Multi-Sensor Fusion',
      blurb: 'Combine camera, lidar, and radar so each covers for the others’ weaknesses.',
      examples: ['Early vs. late fusion comparison', 'Radar-camera fusion for long range or bad weather', 'Robustness when one sensor fails or is miscalibrated'],
      resources: 'nuScenes (all sensors); PointPainting (Unit 4); Unit 2 calibration',
      grad: 'Design a fusion strategy that degrades gracefully under sensor dropout.' },
    { id: 'track', cluster: 'perc', title: 'Multi-Object Tracking',
      blurb: 'Follow the same objects through time, and measure how well you did.',
      examples: ['Kalman-filter tracker on top of a detector', 'Learned vs. classical association', 'Tracking metrics deep-dive (HOTA vs. MOTA)'],
      resources: 'nuScenes tracking; TrackEval; HOTA (Unit 4)',
      grad: 'Improve association under occlusion and quantify the gain.' },
    { id: 'audio', cluster: 'perc', title: 'Acoustic Perception',
      blurb: 'Give the car ears: sirens, horns, and sound-source direction.',
      examples: ['Emergency-siren detection', 'Sound-source localization with a mic array', 'Audio-visual fusion for hidden hazards'],
      resources: 'UrbanSound8K, ESC-50; Unit 3 (STFT); Dubnov & Greer',
      grad: 'Collect a small campus audio set or build an audio-visual model.' },
    { id: 'openworld', cluster: 'perc', title: 'Open-World & Anomaly Detection',
      blurb: 'Notice when the car sees something it has never seen before, and do something sensible.',
      examples: ['Out-of-distribution object detection', 'Road-obstacle anomaly segmentation', 'Corner-case mining from driving logs'],
      resources: 'CODA, SegmentMeIfYouCan; Unit 12',
      grad: 'Propose a new novelty score or evaluation protocol.' },

    { id: 'c3d', cluster: 'map', title: '3D Reconstruction of the UC Merced Campus',
      blurb: 'Build a 3D digital twin of campus from photos, video, or lidar.',
      examples: ['Photogrammetry / Gaussian-splatting model of campus roads', 'Lidar scan stitching with ICP', 'Using the reconstruction for simulation'],
      resources: 'COLMAP, Nerfstudio, Open3D; Unit 6',
      grad: 'Evaluate reconstruction accuracy or make it usable for AV simulation.' },
    { id: 'chd', cluster: 'map', title: 'HD Maps of Campus',
      blurb: 'Create a lane-level map of campus roads: lanes, crosswalks, stop lines, signs.',
      examples: ['Hand-annotated Lanelet2 / OpenDRIVE map of campus', 'Learned map construction (MapTR-style) on nuScenes', 'Importing the campus map into CARLA'],
      resources: 'Lanelet2, OpenDRIVE, OpenStreetMap; Unit 5 (HD maps)',
      grad: 'Automate map building from sensor data and measure accuracy.' },
    { id: 'loc', cluster: 'map', title: 'Localization, SLAM & Registration',
      blurb: 'Know where the car is, to the centimeter, by matching sensors to each other and to a map.',
      examples: ['Lidar odometry with ICP', 'Camera-lidar calibration', 'Localization against a prior map'],
      resources: 'KITTI odometry; KISS-ICP, Open3D; Probabilistic Robotics (Unit 6)',
      grad: 'Improve robustness (dynamic objects, degenerate geometry) with quantified results.' },
    { id: 'route', cluster: 'map', title: 'Campus Route Planner',
      blurb: 'Build a planner that finds good routes across campus for vehicles, shuttles, bikes, or pedestrians.',
      examples: ['Graph search on an OpenStreetMap campus graph', 'Accessibility-aware routing', 'Shuttle or delivery-robot route optimization'],
      resources: 'OpenStreetMap, OSMnx; Unit 8',
      grad: 'Add uncertainty, multi-agent, or personalized cost models.' },

    { id: 'traj', cluster: 'pred', title: 'Vehicle Trajectory Prediction',
      blurb: 'Forecast where surrounding vehicles will be over the next few seconds.',
      examples: ['Multimodal trajectory forecasting on nuScenes or Argoverse 2', 'Map-aware vs. map-free prediction', 'Prediction error analysis in interactions'],
      resources: 'nuScenes prediction, Argoverse 2 motion forecasting; Unit 7 (Deo & Trivedi)',
      grad: 'Extend a forecasting model and beat a published baseline.' },
    { id: 'ped', cluster: 'pred', title: 'Pedestrian Behavior & Interaction',
      blurb: 'Model what pedestrians and cyclists will do, and how they interact with vehicles.',
      examples: ['Crossing-intent prediction', 'Observing crosswalk interactions on campus', 'Vehicle–pedestrian negotiation modeling'],
      resources: 'JAAD, PIE; Unit 7',
      grad: 'Model interaction explicitly (game-theoretic or graph-based).' },

    { id: 'plan', cluster: 'plan', title: 'Motion Planning on nuPlan / NAVSIM',
      blurb: 'Plan the ego vehicle’s motion and evaluate it in closed loop.',
      examples: ['Rule-based vs. learned planner comparison', 'Closed-loop evaluation on nuPlan', 'NAVSIM end-to-end planning'],
      resources: 'nuPlan, NAVSIM; Unit 8 and Unit 9',
      grad: 'Contribute a planner improvement and analyze open- vs. closed-loop gaps.' },
    { id: 'race', cluster: 'plan', title: 'RoboRacer (Small-Scale Autonomous Racing)',
      blurb: 'Make a 1/10-scale autonomous car perceive, plan, and race on a real track.',
      examples: ['Wall-following and gap-following controllers', 'Pure-pursuit or MPC racing line tracking', 'On-car lidar localization'],
      resources: 'RoboRacer (formerly F1TENTH) course materials; ROS 2; Unit 8',
      grad: 'Implement an advanced controller or planner and benchmark lap times.' },
    { id: 'sim', cluster: 'plan', title: 'Simulation & Scenario Generation',
      blurb: 'Use simulation to create and test the rare, dangerous scenarios real data seldom contains.',
      examples: ['Safety-critical scenario generation in CARLA', 'Sim-to-real gap study', 'Benchmarking an agent across generated scenarios'],
      resources: 'CARLA, ScenarioRunner, Scenic; Unit 9',
      grad: 'Propose an adversarial or data-driven scenario generator.' },

    { id: 'dosc', cluster: 'lang', title: 'doScenes / doPlan & the Associated Challenge',
      blurb: 'Driving that follows natural-language instructions from passengers, using the doScenes and doPlan resources.',
      examples: ['Instruction-conditioned trajectory prediction', 'Entering the doScenes / doPlan challenge', 'Analyzing which instructions models fail on'],
      resources: 'doScenes, doPlan (built on nuScenes); Unit 10',
      grad: 'Submit a novel method to the challenge and analyze it.' },
    { id: 'vlm', cluster: 'lang', title: 'Vision-Language Models for Driving',
      blurb: 'Use VLMs and VLAs to describe, reason about, and act in driving scenes.',
      examples: ['Driving-scene question answering', 'Evaluating VLM hallucination on road scenes', 'Language explanations for driving decisions'],
      resources: 'DriveLM, CLIP, Alpamayo-R1; Unit 10',
      grad: 'Fine-tune or prompt-engineer a VLM with rigorous evaluation.' },

    { id: 'safety', cluster: 'safe', title: 'Safety Evaluation & Validation',
      blurb: 'Measure how safe a system is, find its failure cases, and argue when it is safe enough.',
      examples: ['Failure-case mining in a perception or planning model', 'Uncertainty calibration of a detector', 'Comparing safety metrics'],
      resources: 'Koopman & Wagner (2016); Amodei et al. (2016); Units 1, 9, 12',
      grad: 'Propose a new metric or validation method and test it.' },
    { id: 'robust', cluster: 'safe', title: 'Robustness & Security',
      blurb: 'Stress-test perception against corruption, spoofing, and adversarial attacks, and defend it.',
      examples: ['Corruption benchmark for a detector (blur, snow, sensor noise)', 'Adversarial patch on traffic signs', 'Lidar or camera spoofing defense'],
      resources: 'Unit 12 (Sinha et al.); nuScenes-C style corruptions',
      grad: 'Develop and evaluate a defense, not just an attack.' },
    { id: 'ethics', cluster: 'safe', title: 'Fairness, Accessibility & Trust',
      blurb: 'Ask whether autonomous systems work equally well, and feel trustworthy, for everyone.',
      examples: ['Auditing pedestrian detection across groups', 'Accessibility of AV services', 'Trust and explainability user study'],
      resources: 'Unit 13 (Selbst et al.; DeVries et al.; Moral Machine)',
      grad: 'Combine a technical audit with a mitigation or a user study.' }
  ];

  var AREA = {};
  AREAS.forEach(function (a) { AREA[a.id] = a; });

  // Projects on the project ideas page (cse164-projects.html), by quiz area.
  // Ids match the anchors on that page.
  var PROJECTS_URL = '/teaching/cse164/projects/';
  var PROJECTS = [
    { id: 'roboracer-lap', title: 'Complete a lap with RoboRacer', fit: 'CSE 164', areas: ['race', 'loc'] },
    { id: 'roboracer-agent', title: 'An AI agent that watches, debugs, and reprograms the RoboRacer', fit: 'EECS 264', areas: ['race', 'vlm', 'safety'] },
    { id: 'ride-experience', title: 'A ride anyone can take alone', fit: 'Any track', areas: ['cabin_pax', 'ethics', 'vlm'] },
    { id: 'ready-to-go', title: 'Is everyone ready to go? Cabin and driver monitoring', fit: 'Any track', areas: ['cabin_pax', 'dms_att', 'dms_take', 'dms_state'] },
    { id: 'av-incident', title: 'AV incident investigation: what went wrong, and what would fix it?', fit: 'Any track', areas: ['safety', 'sim', 'openworld', 'robust'] },
    { id: 'siren', title: 'Hear it before you see it', fit: 'Any track', areas: ['audio', 'fusion'] },
    { id: 'campus-map', title: 'Map the UC Merced campus', fit: 'Any track', areas: ['c3d', 'chd', 'loc', 'route'] },
    { id: 'crosswalk', title: 'Will they cross?', fit: 'Any track', areas: ['ped', 'traj'] },
    { id: 'instructions', title: 'Drive where I tell you', fit: 'Any track', areas: ['dosc', 'vlm', 'plan', 'traj'] }
  ];

  function projectLinks(areaId) {
    var found = PROJECTS.filter(function (p) { return p.areas.indexOf(areaId) !== -1; });
    if (!found.length) return null;
    return el('div', { class: 'pq-projects' }, [
      el('strong', { text: 'Project ideas:' }),
      el('ul', {}, found.map(function (p) {
        return el('li', {}, [el('a', { href: PROJECTS_URL + '#' + p.id, text: p.title }), p.fit === 'Any track' ? null : ' (best fit: ' + p.fit + ')']);
      }))
    ]);
  }

  // ---------------------------------------------------------------------------
  // Questions. Each option adds points (w) to project areas.
  // ---------------------------------------------------------------------------
  var QUESTIONS = [
    { id: 'focus', type: 'rank',
      prompt: 'Which parts of a self-driving system pull you in the most?',
      sub: 'Click them in order, starting with your favorite. Rank as many as you like; click one again to remove it.',
      options: [
        { label: 'The people inside the car', hint: 'drivers, passengers, handoff', w: { dms_att: 3, dms_take: 3, dms_state: 3, cabin_pax: 3 } },
        { label: 'Seeing and understanding the world', hint: 'cameras, lidar, radar, audio', w: { p2d: 3, p3d: 3, fusion: 2, track: 2, openworld: 2, audio: 1 } },
        { label: 'Knowing where we are', hint: 'maps, localization, 3D models', w: { c3d: 3, chd: 3, loc: 3, route: 2 } },
        { label: 'Predicting what others will do', hint: 'cars, pedestrians, cyclists', w: { traj: 3, ped: 3, dms_take: 1 } },
        { label: 'Actually driving the car', hint: 'planning, control, racing', w: { plan: 3, race: 3, sim: 2, route: 1 } },
        { label: 'Talking with the car', hint: 'language, instructions, explanations', w: { dosc: 3, vlm: 3, cabin_pax: 1 } },
        { label: 'What could go wrong', hint: 'safety, attacks, fairness', w: { safety: 3, robust: 3, ethics: 3, openworld: 1 } }
      ] },

    { id: 'question', type: 'multi', max: 5,
      prompt: 'Which questions would you most like to answer?',
      sub: 'Pick up to 5. This counts the most toward your match.',
      options: [
        { label: 'Is the driver actually watching the road?', w: { dms_att: 5 } },
        { label: 'Is the driver ready to take back control right now?', w: { dms_take: 5 } },
        { label: 'Is the driver drowsy, stressed, or impaired?', w: { dms_state: 5 } },
        { label: 'Who is in the car, and are they safe and comfortable?', w: { cabin_pax: 5 } },
        { label: 'Can we detect objects reliably at night or in the rain?', w: { p2d: 5, robust: 1 } },
        { label: 'Where exactly is every car and cyclist, in 3D?', w: { p3d: 5 } },
        { label: 'How should camera, lidar, and radar be combined?', w: { fusion: 5 } },
        { label: 'Can we keep track of the same object over time?', w: { track: 5 } },
        { label: 'Can a car hear a siren before it sees the ambulance?', w: { audio: 5 } },
        { label: 'What happens when the car sees something it has never seen?', w: { openworld: 5 } },
        { label: 'Can we build a 3D digital twin of UC Merced?', w: { c3d: 5 } },
        { label: 'What would a self-driving map of campus look like?', w: { chd: 5 } },
        { label: 'Where is the car, to the centimeter?', w: { loc: 5 } },
        { label: 'What is the best route across campus for a given person?', w: { route: 5 } },
        { label: 'Where will that car be in five seconds?', w: { traj: 5 } },
        { label: 'Will that pedestrian step into the crosswalk?', w: { ped: 5 } },
        { label: 'How should the car plan safe, comfortable motion?', w: { plan: 5 } },
        { label: 'How fast can a small robot car get around a track?', w: { race: 5 } },
        { label: 'Can we generate the scary scenarios real data rarely has?', w: { sim: 5, safety: 1 } },
        { label: 'Can the car follow "pull over behind the blue truck"?', w: { dosc: 5 } },
        { label: 'Can a vision-language model explain what it sees on the road?', w: { vlm: 5 } },
        { label: 'How do we show an autonomous vehicle is safe enough?', w: { safety: 5 } },
        { label: 'Can someone fool or break the perception system?', w: { robust: 5 } },
        { label: 'Does the system work fairly and accessibly for everyone?', w: { ethics: 5 } }
      ] },

    { id: 'data', type: 'multi', max: 4,
      prompt: 'What kind of data would you most enjoy working with?',
      sub: 'Pick up to 4.',
      options: [
        { label: 'Camera images and video', w: { p2d: 2, ped: 1, dms_att: 2, cabin_pax: 1, openworld: 1, c3d: 1, vlm: 1 } },
        { label: 'Lidar and 3D point clouds', w: { p3d: 2, loc: 2, c3d: 2, fusion: 1, track: 1 } },
        { label: 'Several sensors at once (camera + lidar + radar)', w: { fusion: 3, p3d: 1 } },
        { label: 'Audio', w: { audio: 3, dms_state: 1, cabin_pax: 1 } },
        { label: 'Maps, road networks, and graphs', w: { chd: 2, route: 3, plan: 1 } },
        { label: 'Trajectories and time series', w: { traj: 2, ped: 1, dms_take: 1, track: 1 } },
        { label: 'Language together with images', w: { dosc: 2, vlm: 2 } },
        { label: 'Driver signals (gaze, hands, heart rate)', w: { dms_state: 2, dms_take: 2, dms_att: 1 } },
        { label: 'Simulator logs and scenarios', w: { sim: 2, plan: 1, safety: 1 } }
      ] },

    { id: 'where', type: 'multi', max: 3,
      prompt: 'Where would you like your project to happen?',
      sub: 'Pick up to 3.',
      options: [
        { label: 'On a public benchmark dataset', hint: 'nuScenes, nuPlan, Argoverse', w: { p3d: 1, traj: 1, track: 1, plan: 1, fusion: 1, dosc: 1, vlm: 1 } },
        { label: 'Out on the UC Merced campus', hint: 'collecting real data', w: { c3d: 3, chd: 3, route: 2, ped: 2, loc: 1 } },
        { label: 'On a small physical robot car', w: { race: 4, loc: 1 } },
        { label: 'In a driving simulator', w: { sim: 3, plan: 2, safety: 1 } },
        { label: 'Studying people (with consent)', hint: 'drivers, passengers, users', w: { dms_att: 2, dms_take: 2, dms_state: 2, cabin_pax: 2, ethics: 1 } },
        { label: 'On a competition leaderboard', w: { dosc: 3, plan: 1, traj: 1, p3d: 1, race: 1 } }
      ] },

    { id: 'hands', type: 'single',
      prompt: 'How do you feel about hardware and fieldwork?',
      options: [
        { label: 'Love it: give me sensors, cables, and a parking lot', w: { race: 3, c3d: 2, loc: 1, audio: 1, ped: 1 } },
        { label: 'Some is fine', w: { c3d: 1, chd: 1, route: 1, cabin_pax: 1 } },
        { label: 'I would rather stay fully computational', w: { p3d: 1, traj: 1, plan: 1, vlm: 1, robust: 1, dosc: 1 } }
      ] },

    { id: 'proud', type: 'single',
      prompt: 'At the end of the semester, what would you be proudest to show?',
      options: [
        { label: 'Beating a baseline on a benchmark', w: { p3d: 2, traj: 2, plan: 2, track: 1, dosc: 1 } },
        { label: 'A 3D model or map of campus others can use', w: { c3d: 3, chd: 3 } },
        { label: 'A demo that physically drives', w: { race: 3 } },
        { label: 'A tool people actually use', w: { route: 3, cabin_pax: 1, dms_att: 1 } },
        { label: 'An insight into when and why systems fail', w: { safety: 3, robust: 2, openworld: 2 } },
        { label: 'A finding about people, trust, or fairness', w: { ethics: 3, dms_take: 1, ped: 1 } },
        { label: 'A car that understands or explains itself in language', w: { vlm: 3, dosc: 2 } }
      ] },

    { id: 'units', type: 'multi', max: 3,
      prompt: 'Which course units sound most interesting?',
      sub: 'Pick up to 3.',
      options: [
        { label: '1. Overview of Autonomous Driving and Safety', w: { safety: 1, ethics: 1 } },
        { label: '2. Sensors, Calibration, and Data Foundations', w: { fusion: 2, loc: 1, audio: 1 } },
        { label: '3. Perception Preliminaries (Vision + Audio)', w: { audio: 2, p2d: 1 } },
        { label: '4. Detection, Segmentation, Tracking', w: { p2d: 2, track: 2, fusion: 1 } },
        { label: '5. 3D Perception and BEV Representations', w: { p3d: 2, chd: 1 } },
        { label: '6. State Estimation and Mapping', w: { loc: 2, c3d: 1, chd: 1 } },
        { label: '7. Prediction and Behavior Modeling', w: { traj: 2, ped: 2 } },
        { label: '8. Planning and Control', w: { plan: 2, race: 2, route: 1 } },
        { label: '9. Evaluation and Simulation', w: { sim: 2, plan: 1, safety: 1 } },
        { label: '10. Vision-Language Models', w: { vlm: 2, dosc: 2 } },
        { label: '11. Human-Centered Autonomy', w: { dms_att: 1, dms_take: 1, dms_state: 1, cabin_pax: 1 } },
        { label: '12. Robustness, Safety, and Security', w: { robust: 2, safety: 1, openworld: 1 } },
        { label: '13. Ethics and Responsible Deployment', w: { ethics: 2 } }
      ] },

    { id: 'skills', type: 'multi', max: 10,
      prompt: 'Which of these are you already comfortable with?',
      sub: 'Pick any that apply. This helps us balance teams; it barely affects your match.',
      options: [
        { label: 'Python', w: {} },
        { label: 'PyTorch / training deep models', w: { p3d: 1, traj: 1 } },
        { label: 'C++', w: { race: 1, loc: 1 } },
        { label: 'ROS / ROS 2', w: { race: 1, loc: 1 } },
        { label: 'Linux and embedded boards', w: { race: 1 } },
        { label: '3D geometry and linear algebra', w: { loc: 1, c3d: 1 } },
        { label: 'Classical computer vision (OpenCV)', w: { p2d: 1 } },
        { label: 'Web or app development', w: { route: 2 } },
        { label: 'Signal processing / audio', w: { audio: 1 } },
        { label: 'User studies or survey design', w: { ethics: 1, dms_take: 1 } },
        { label: 'None of these yet', w: {} }
      ] }
  ];

  var LEVELS = [
    { v: 'UG', label: 'Undergraduate (CSE 164)' },
    { v: 'UG-H', label: 'Undergraduate Honors (CSE 164)' },
    { v: 'GR', label: 'Graduate (EECS 264)' }
  ];
  var SIZES = [
    { v: '1', label: 'Solo', grad: true },
    { v: '2', label: '2' },
    { v: '3', label: '3' },
    { v: '4', label: '4' },
    { v: '5', label: '5' },
    { v: 'any', label: 'No preference' }
  ];
  var MIXES = [
    { v: 'UG', label: 'Undergrads only' },
    { v: 'GR', label: 'Grads only' },
    { v: 'MIX', label: 'A mix of both' },
    { v: 'any', label: 'No preference' }
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var state = load() || freshState();

  function freshState() {
    return { step: 0, profile: { name: '', email: '', level: '', size: '', mix: '', mates: '' }, answers: {}, idea: '' };
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  var TOTAL = QUESTIONS.length + 2; // profile + questions + results
  var root = document.getElementById('pq-app');
  if (!root) return;

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c == null) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }
  function clean(s) { return String(s || '').replace(/[|\r\n\t]+/g, ' ').trim(); }
  function isGrad() { return state.profile.level === 'GR'; }

  // For 'rank' questions, an option's weights are scaled by its position:
  // 1st counts fully, then 3/4, 1/2, 1/4; anything ranked lower adds nothing.
  var RANK_SCALE = [1, 0.75, 0.5, 0.25];

  function scores() {
    var s = {};
    AREAS.forEach(function (a) { s[a.id] = 0; });
    QUESTIONS.forEach(function (q) {
      (state.answers[q.id] || []).forEach(function (i, pos) {
        var w = q.options[i] && q.options[i].w;
        var scale = q.type === 'rank' ? (RANK_SCALE[pos] || 0) : 1;
        if (w) Object.keys(w).forEach(function (k) { s[k] += w[k] * scale; });
      });
    });
    return s;
  }
  function ranked() {
    var s = scores();
    return AREAS.map(function (a, i) { return { id: a.id, score: s[a.id], i: i }; })
      .sort(function (x, y) { return y.score - x.score || x.i - y.i; });
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  function render() {
    root.innerHTML = '';
    var pct = Math.round((state.step / (TOTAL - 1)) * 100);
    root.appendChild(el('div', { class: 'pq-progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, [
      el('div', { class: 'pq-progress-fill', style: 'width:' + pct + '%' })
    ]));
    root.appendChild(el('div', { class: 'pq-stepcount', text: state.step < TOTAL - 1 ? 'Step ' + (state.step + 1) + ' of ' + (TOTAL - 1) : 'Your results' }));

    if (state.step === 0) renderProfile();
    else if (state.step <= QUESTIONS.length) renderQuestion(QUESTIONS[state.step - 1]);
    else renderResults();

    var h = root.querySelector('h3');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  function go(delta) {
    state.step = Math.max(0, Math.min(TOTAL - 1, state.step + delta));
    save();
    render();
    var top = document.getElementById('quiz');
    if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function navRow(canNext, nextLabel) {
    var back = state.step > 0 ? el('button', { type: 'button', class: 'pq-btn pq-btn-ghost', onclick: function () { go(-1); } }, ['← Back']) : el('span');
    var next = el('button', { type: 'button', class: 'pq-btn pq-btn-primary', onclick: function () { if (canNext()) go(1); } }, [nextLabel || 'Next →']);
    return el('div', { class: 'pq-nav' }, [back, next]);
  }

  function chipGroup(name, items, current, onPick) {
    var wrap = el('div', { class: 'pq-chips', role: 'radiogroup', 'aria-label': name });
    items.forEach(function (it) {
      var on = current === it.v;
      wrap.appendChild(el('button', {
        type: 'button', class: 'pq-chip' + (on ? ' is-on' : ''), role: 'radio', 'aria-checked': on ? 'true' : 'false',
        onclick: function () { onPick(it.v); }
      }, [it.label]));
    });
    return wrap;
  }

  function renderProfile() {
    var p = state.profile;
    var err = el('div', { class: 'pq-error', role: 'alert' });
    function field(label, input, note) {
      return el('label', { class: 'pq-field' }, [el('span', { class: 'pq-field-label', text: label }), input, note ? el('span', { class: 'pq-field-note', text: note }) : null]);
    }
    function textInput(key, type, placeholder) {
      return el('input', { type: type, value: p[key], placeholder: placeholder || '', oninput: function (e) { p[key] = e.target.value; save(); } });
    }
    function group(label, node) {
      return el('div', { class: 'pq-field' }, [el('span', { class: 'pq-field-label', text: label }), node]);
    }

    var sizes = SIZES.filter(function (s) { return !s.grad || isGrad(); });
    if (!isGrad() && p.size === '1') p.size = '';

    root.appendChild(el('div', { class: 'pq-card' }, [
      el('h3', { text: 'About you' }),
      el('p', { class: 'muted', text: 'We use this to form teams. Your answers stay in this browser until you submit them at the end.' }),
      field('Name', textInput('name', 'text', 'First and last name')),
      field('UC Merced email', textInput('email', 'email', 'you@ucmerced.edu')),
      group('I am enrolled as', chipGroup('Level', LEVELS, p.level, function (v) { p.level = v; save(); render(); })),
      group('Ideal team size' + (isGrad() ? '' : ' (including you)'), chipGroup('Team size', sizes, p.size, function (v) { p.size = v; save(); render(); })),
      group('I would like teammates who are', chipGroup('Teammates', MIXES, p.mix, function (v) { p.mix = v; save(); render(); })),
      field('Anyone you already want to work with? (optional)', textInput('mates', 'text', 'Names, separated by commas'), 'They should list you too.'),
      err,
      navRow(function () {
        var missing = [];
        if (!p.name.trim()) missing.push('your name');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email.trim())) missing.push('a valid email');
        if (!p.level) missing.push('your enrollment');
        if (!p.size) missing.push('a team size');
        if (!p.mix) missing.push('a teammate preference');
        err.textContent = missing.length ? 'Please add ' + missing.join(', ') + '.' : '';
        return missing.length === 0;
      }, 'Start the quiz →')
    ]));
  }

  function renderQuestion(q) {
    var sel = state.answers[q.id] || [];
    var err = el('div', { class: 'pq-error', role: 'alert' });
    var multi = q.type === 'multi';
    var rank = q.type === 'rank';
    var list = el('div', { class: 'pq-options' + (q.options.length > 9 ? ' pq-options-dense' : ''), role: multi || rank ? 'group' : 'radiogroup', 'aria-label': q.prompt });

    q.options.forEach(function (o, i) {
      var at = sel.indexOf(i);
      var on = at !== -1;
      var mark = rank
        ? el('span', { class: 'pq-option-mark pq-rank-mark', 'aria-hidden': 'true', text: on ? String(at + 1) : '' })
        : el('span', { class: 'pq-option-mark', 'aria-hidden': 'true' });
      var attrs = {
        type: 'button', class: 'pq-option' + (on ? ' is-on' : ''),
        onclick: function () {
          var cur = (state.answers[q.id] || []).slice();
          var at = cur.indexOf(i);
          if (!multi && !rank) {
            state.answers[q.id] = [i];
            save();
            go(1);
            return;
          }
          if (at !== -1) cur.splice(at, 1);
          else if (rank || cur.length < q.max) cur.push(i);
          else { err.textContent = 'You can pick up to ' + q.max + '. Unselect one first.'; return; }
          state.answers[q.id] = cur;
          save();
          render();
        }
      };
      if (rank) {
        attrs['aria-pressed'] = on ? 'true' : 'false';
        attrs['aria-label'] = o.label + (o.hint ? ' (' + o.hint + ')' : '') + (on ? ', ranked ' + (at + 1) : ', not ranked');
      } else {
        attrs.role = multi ? 'checkbox' : 'radio';
        attrs['aria-checked'] = on ? 'true' : 'false';
      }
      list.appendChild(el('button', attrs, [mark, el('span', { class: 'pq-option-text' }, [
        el('span', { text: o.label }), o.hint ? el('span', { class: 'pq-option-hint', text: o.hint }) : null
      ])]));
    });

    var counter = multi && q.max < 10 ? el('span', { class: 'pq-counter', text: sel.length + ' / ' + q.max + ' selected' })
      : rank ? el('span', { class: 'pq-counter', text: sel.length + ' / ' + q.options.length + ' ranked' }) : null;

    root.appendChild(el('div', { class: 'pq-card' }, [
      el('h3', { text: q.prompt }),
      q.sub ? el('p', { class: 'muted' }, [q.sub, counter ? ' ' : null, counter]) : (counter ? el('p', { class: 'muted' }, [counter]) : null),
      list,
      err,
      navRow(function () {
        if (!(state.answers[q.id] || []).length) { err.textContent = 'Pick at least one to continue.'; return false; }
        return true;
      }, state.step === QUESTIONS.length ? 'See my matches →' : null)
    ]));
  }

  function areaCard(a, rank, score, top) {
    var bar = Math.max(4, Math.round((score / (top || 1)) * 100));
    return el('div', { class: 'pq-area' + (rank === 1 ? ' pq-area-top' : '') }, [
      el('div', { class: 'pq-area-head' }, [
        el('span', { class: 'pq-area-rank', text: '#' + rank }),
        el('div', {}, [
          el('div', { class: 'pq-area-cluster', text: CLUSTERS[a.cluster] }),
          el('div', { class: 'pq-area-title', text: a.title })
        ])
      ]),
      el('div', { class: 'pq-fit' }, [el('div', { class: 'pq-fit-fill', style: 'width:' + bar + '%' })]),
      el('p', { text: a.blurb }),
      el('ul', { class: 'pq-examples' }, a.examples.map(function (x) { return el('li', { text: x }); })),
      el('p', { class: 'pq-resources' }, [el('strong', { text: 'Starting points: ' }), a.resources]),
      isGrad() ? el('p', { class: 'pq-grad' }, [el('strong', { text: 'EECS 264 extension: ' }), a.grad]) : null,
      projectLinks(a.id)
    ]);
  }

  function buildCode() {
    var p = state.profile;
    var r = ranked();
    var skillsQ = QUESTIONS.filter(function (q) { return q.id === 'skills'; })[0];
    var skills = (state.answers.skills || []).map(function (i) { return skillsQ.options[i].label; });
    var fields = [
      'CSE164-QUIZ-v2',
      clean(p.name),
      clean(p.email),
      p.level,
      'size=' + p.size,
      'with=' + p.mix,
      'cluster=' + AREA[r[0].id].cluster,
      'top5=' + r.slice(0, 5).map(function (x) { return x.id + ':' + x.score; }).join(','),
      'skills=' + clean(skills.join('; ')),
      'mates=' + clean(p.mates),
      'idea=' + clean(state.idea)
    ];
    return fields.join(' | ');
  }

  function renderResults() {
    var r = ranked();
    var top = r[0].score;
    var wrap = el('div', { class: 'pq-card' });

    wrap.appendChild(el('h3', { text: 'Your best-matching project areas' }));
    wrap.appendChild(el('p', { class: 'muted', text: 'These are broad areas, not assigned projects. Where we have a specific project idea for an area, it is linked, and you can always define your own. Bars show how strongly your answers point to each area, relative to your top match.' }));
    r.slice(0, 3).forEach(function (x, i) { wrap.appendChild(areaCard(AREA[x.id], i + 1, x.score, top)); });

    var more = el('details', { class: 'faq pq-more' }, [el('summary', { text: 'Also a good fit' })]);
    var ul = el('ul', { class: 'clean-list' });
    r.slice(3, 7).forEach(function (x) {
      ul.appendChild(el('li', {}, [el('strong', { text: AREA[x.id].title }), ' — ' + AREA[x.id].blurb]));
    });
    more.appendChild(ul);
    wrap.appendChild(more);

    var idea = el('textarea', { rows: '3', placeholder: 'Describe a project of your own, a dataset you want to use, or an idea outside these areas.', oninput: function (e) { state.idea = e.target.value; save(); refreshCode(); } });
    idea.value = state.idea;

    var codeBox = el('textarea', { class: 'pq-code', rows: '4', readonly: 'readonly', 'aria-label': 'Your quiz code' });
    var copyBtn = el('button', { type: 'button', class: 'pq-btn pq-btn-ghost', onclick: function () {
      codeBox.select();
      var done = function () { copyBtn.textContent = 'Copied ✓'; setTimeout(function () { copyBtn.textContent = 'Copy code'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(codeBox.value).then(done, function () { document.execCommand('copy'); done(); });
      else { document.execCommand('copy'); done(); }
    } }, ['Copy code']);

    var submitRow = el('div', { class: 'pq-nav' });
    submitRow.appendChild(el('button', { type: 'button', class: 'pq-btn pq-btn-ghost', onclick: function () { go(-1); } }, ['← Back']));
    var right = el('div', { class: 'pq-nav-right' }, [copyBtn]);
    if (SUBMIT.formUrl && SUBMIT.entry) {
      right.appendChild(el('button', { type: 'button', class: 'pq-btn pq-btn-primary', onclick: function () {
        var url = SUBMIT.formUrl + '?usp=pp_url&entry.' + SUBMIT.entry + '=' + encodeURIComponent(buildCode());
        window.open(url, '_blank', 'noopener');
      } }, ['Submit →']));
    }
    submitRow.appendChild(right);

    function refreshCode() { codeBox.value = buildCode(); }

    wrap.appendChild(el('h3', { class: 'pq-subhead', text: 'Define your own project' }));
    wrap.appendChild(el('p', { class: 'muted', text: 'Choosing your own project is always an option. If you already have one in mind, describe it here.' }));
    wrap.appendChild(el('label', { class: 'pq-field' }, [el('span', { class: 'pq-field-label', text: 'Your project idea (optional)' }), idea]));

    wrap.appendChild(el('h3', { class: 'pq-subhead', text: 'Submit' }));
    wrap.appendChild(el('p', { class: 'muted', text: SUBMIT.formUrl && SUBMIT.entry
      ? 'Press Submit to open the course form with your code already filled in, then send the form.'
      : 'Copy your code and submit it as described on CatCourses.' }));
    wrap.appendChild(codeBox);
    wrap.appendChild(submitRow);
    wrap.appendChild(el('p', { class: 'pq-restart' }, [el('button', { type: 'button', class: 'pq-link', onclick: function () {
      if (confirm('Clear your answers and start over?')) { state = freshState(); save(); render(); }
    } }, ['Start over'])]));

    root.appendChild(wrap);
    refreshCode();
  }

  // ---------------------------------------------------------------------------
  // Catalog of all areas (static list below the quiz)
  // ---------------------------------------------------------------------------
  var catalog = document.getElementById('pq-catalog');
  if (catalog) {
    Object.keys(CLUSTERS).forEach(function (c) {
      catalog.appendChild(el('h3', { text: CLUSTERS[c] }));
      AREAS.filter(function (a) { return a.cluster === c; }).forEach(function (a) {
        catalog.appendChild(el('details', { class: 'faq', id: 'area-' + a.id }, [
          el('summary', { text: a.title }),
          el('p', { text: a.blurb }),
          el('ul', {}, a.examples.map(function (x) { return el('li', { text: x }); })),
          el('p', { class: 'muted' }, [el('strong', { text: 'Starting points: ' }), a.resources]),
          el('p', { class: 'muted' }, [el('strong', { text: 'EECS 264 extension: ' }), a.grad]),
          projectLinks(a.id)
        ]));
      });
    });
  }

  render();

  // Links from the project ideas page point at one area (#area-<id>): open it.
  function openLinkedArea() {
    var target = /^#area-\w+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if (target) { target.open = true; target.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openLinkedArea);
  openLinkedArea();
})();
