// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is linking cards to test a hypothesis fun, and does it feel like you worked it out, in a case small enough for one board?
// Date: 2026-12-07
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  // The clock: what each action costs in case minutes (the MVP's costos)
  wrong_attempt_min: { value: 10, min: 0, max: 60, step: 5 },   // a failed "Comprovar"
  hint_min: { value: 15, min: 0, max: 60, step: 5 },            // each hint
  press_min: { value: 5, min: 0, max: 30, step: 1 },             // pressing a sentence or showing a card to a suspect, in an interview
  camera_search_min: { value: 30, min: 0, max: 120, step: 5 },  // look for cameras at a place
  recording_min: { value: 20, min: 0, max: 120, step: 5 },      // watch one hour of footage
  plate_min: { value: 15, min: 0, max: 60, step: 5 },           // plate lookup
  record_min: { value: 15, min: 0, max: 60, step: 5 },          // police record of a person
  phone_min: { value: 45, min: 0, max: 180, step: 5 },          // dump a phone
  interrogation_min: { value: 20, min: 0, max: 240, step: 10 }, // call a person in to be interviewed
  question_min: { value: 15, min: 0, max: 60, step: 5 },        // each new question in an interview
  question_points: { value: 20, min: 0, max: 100, step: 5 },    // points each question takes off the final score
  lab_min: { value: 120, min: 0, max: 480, step: 10 },          // lab analysis of a sample
  reference_hours: { value: 5.5, min: 1, max: 12, step: 0.5 },  // case hours for the top rating; score drops past it
  case_start_hour: { value: 9.5, min: 0, max: 23.5, step: 0.5 },// the case clock at the start (09:30)
  min_pieces: { value: 2, min: 1, max: 4, step: 1 },            // pieces a proof needs
  max_pieces: { value: 4, min: 2, max: 6, step: 1 },            // pieces a hypothesis can hold
  max_accuse_pieces: { value: 3, min: 1, max: 5, step: 1 },     // evidence cards in the accusation
  hour_points: { value: 120, min: 0, max: 300, step: 5 },       // points off for each case hour past the reference
  // Going from place to place (map version): case minutes, rounded to 5
  travel_base_min: { value: 5, min: 0, max: 30, step: 5 },      // any trip
  travel_min_per_100px: { value: 5, min: 0, max: 20, step: 1 }, // plus this for each 100 px apart on the map
  travel_allow_hours: { value: 2, min: 0, max: 6, step: 0.5 },  // hours of driving the stars and the score forgive
  // «Nit al Port», the second case: the author's own costs. Each replaces the value of the same
  // name above while that case is open.
  port_camera_search_min: { value: 60, min: 0, max: 180, step: 5 },
  port_recording_min: { value: 30, min: 0, max: 120, step: 5 },
  port_plate_min: { value: 15, min: 0, max: 60, step: 5 },
  port_record_min: { value: 20, min: 0, max: 60, step: 5 },
  port_phone_min: { value: 60, min: 0, max: 180, step: 5 },
  port_interrogation_min: { value: 60, min: 0, max: 240, step: 10 }, // plus the questions: about the author's 120 in all
  port_question_min: { value: 15, min: 0, max: 60, step: 5 },
  port_lab_min: { value: 360, min: 0, max: 720, step: 30 },
  port_wrong_attempt_min: { value: 10, min: 0, max: 60, step: 5 },
  port_hint_min: { value: 15, min: 0, max: 60, step: 5 },
  port_reference_hours: { value: 28, min: 5, max: 60, step: 0.5 },  // within 7/10 of it: three stars
  port_hour_points: { value: 25, min: 0, max: 200, step: 5 },
  port_case_start_hour: { value: 8, min: 0, max: 23.5, step: 0.5 },
  port_travel_allow_hours: { value: 4.5, min: 0, max: 12, step: 0.5 },
  // its two tools of its own
  social_min: { value: 45, min: 0, max: 120, step: 5 },         // look through someone's social profile
  wiretap_min: { value: 180, min: 0, max: 480, step: 10 },      // tap someone's phone
  // Feel
  card_tilt_deg: { value: 4, min: 0, max: 12, step: 0.5 },      // random tilt of a pinned card
  folders_from: { value: 8, min: 4, max: 20, step: 1 },         // with more cards than this the board sorts them by type on its own
  card_drop_s: { value: 0.45, min: 0.1, max: 1.5, step: 0.05 }, // a new card falling onto the board
  stagger_s: { value: 0.35, min: 0, max: 1, step: 0.05 },       // delay between cards arriving together
  cam_walk_fps: { value: 4, min: 1, max: 12, step: 0.5 },       // steps of the walk shown a second, on a camera
  cam_walk_speed: { value: 0.28, min: 0, max: 1, step: 0.02 },  // how far they get a second, in body heights
  cam_loop_s: { value: 2.8, min: 1, max: 8, step: 0.2 },        // then the clip starts over
  cam_gesture_s: { value: 0.9, min: 0.3, max: 3, step: 0.1 },   // someone standing: how often they move
  travel_zoom_s: { value: 2.4, min: 0.5, max: 6, step: 0.1 },   // a trip: the map screen opening up to the whole screen
  travel_s: { value: 6.5, min: 3, max: 20, step: 0.5 },         // then how long the light takes to cross it
  travel_fade_s: { value: 3.6, min: 1, max: 8, step: 0.1 },     // fading to black as it gets near
  travel_title_s: { value: 4, min: 1, max: 10, step: 0.5 },     // then the place's name, alone on black
  travel_arrive_s: { value: 2.6, min: 0.5, max: 6, step: 0.1 }, // then the place fading in
  search_reach: { value: 1, min: 0.5, max: 2, step: 0.1 },       // searching a scene: how big the targets are
  search_glint_s: { value: 45, min: 10, max: 180, step: 5 },      // without a find this long, one of the things glints
  torch_r: { value: 150, min: 80, max: 300, step: 5 },           // the torch beam, in pixels of the screen
  torch_s: { value: 150, min: 40, max: 600, step: 10 },          // seconds of beam in a set of cells
  uv_drain: { value: 2, min: 1, max: 5, step: 0.5 },             // the UV light drains the cells this many times faster
  torch_swap_min: { value: 5, min: 0, max: 30, step: 1 },        // case minutes to fetch new cells from the van
  examine_s: { value: 3.5, min: 0.4, max: 5, step: 0.1 },        // seconds to hold the beam on a thing to examine it
  search_pan_speed: { value: 560, min: 200, max: 1200, step: 20 },  // pixels a second the view moves
  search_edge_px: { value: 46, min: 10, max: 120, step: 2 },     // how close to the edge of the screen the view starts to move
  search_done_s: { value: 1.6, min: 0.5, max: 4, step: 0.1 },    // the scene stays up after the last find
  string_sag: { value: 22, min: 0, max: 60, step: 1 },          // px the red string droops
  stamp_s: { value: 1.1, min: 0.3, max: 3, step: 0.1 },         // DEMOSTRAT stamp animation
  clock_roll_s: { value: 0.7, min: 0.1, max: 2, step: 0.1 },    // the clock rolling forward after an action
  toast_s: { value: 3.2, min: 1, max: 8, step: 0.2 },           // how long a note stays on screen
  type_cps: { value: 90, min: 30, max: 300, step: 10 },         // how fast a suspect's answer appears
  phone_load_s: { value: 1.4, min: 0, max: 4, step: 0.2 },      // the phone dump's progress bar, first time only
  resolve_s: { value: 2.4, min: 0.5, max: 6, step: 0.1 },       // a proven question stays open this long, then moves to «Resoltes»
  file_delay_s: { value: 1.4, min: 0, max: 4, step: 0.2 },      // after DEMOSTRAT, before the evidence slides inside
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  resolt_modal: { value: 1, min: 0, max: 1, step: 1 },           // 1: after a deduction, an animated title and a «what now» window
  resolt_delay_s: { value: 2.4, min: 0.5, max: 6, step: 0.1 },    // after the stamp lands on the board, before the title
  resolt_title_s: { value: 3.4, min: 1, max: 8, step: 0.2 },      // how long the animated title stays before the window
  end_star_s: { value: 0.5, min: 0.2, max: 1.2, step: 0.05 },       // seconds between one star and the next on the ending paper
  music_volume: { value: 0.8, min: 0, max: 1, step: 0.05 },     // the jazz tracks under everything (they are already levelled to one loudness)
};
