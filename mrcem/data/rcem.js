// The 7 RCEM MRCEM OSCE marking domains (RCEM Domain Based Marking, 2025) and the mapping of every item to them.
// Each station tests 1–4 domains and is scored 0–10; 16 stations = 160 marks.
window.RCEM = {
  domains: {
    reason:   "Clinical reasoning / decision making",
    practical:"Practical / pinnacle skills",
    comm:     "Communication (incl. conflict)",
    teach:    "Teaching skills",
    history:  "History taking / information gathering",
    org:      "Organisation / prioritisation",
    exam:     "Clinical examination skills"
  },
  // explicit tags; anything not listed: SBA -> reason, Say-it -> comm
  tags: {
    // history taking
    hx01:["history"],hx02:["history"],hx03:["history"],hx04:["history"],hx05:["history"],hx06:["history"],hx07:["history"],
    hx08:["history"],hx09:["history","comm"],hx10:["history"],hx11:["history"],hx12:["history"],hx13:["history","reason"],
    hx14:["history","comm"],hx15:["history","org"],tr24:["history"],"9":["history"],pd31:["history","comm"],py09:["history","comm"],
    // teaching
    cm13:["teach"],
    // organisation / prioritisation: team leadership, handover, referral
    rs26:["org"],rs27:["org","practical"],rs28:["org","comm"],tr22:["org"],cm20:["org","comm"],"25":["org","reason"],
    rs29:["org","comm"],cd19:["org","comm"],md23:["org","comm"],ob20:["org","comm"],sg22:["org","comm"],pd33:["org","comm"],tr23:["org","comm"],
    // practical / procedural (consent, explanation, technique)
    sg19:["practical","comm"],cm07:["practical","comm"],cd20:["practical","comm"],nr10:["practical","comm"],tr25:["practical","comm"],
    tr08:["practical","reason"],tr11:["practical","reason"],tr16:["practical","reason"],sg14:["practical","reason"],
    pd23:["practical","reason"],ob10:["practical","reason"],ob11:["practical","reason"],rs05:["practical","reason"],rs22:["practical","reason"],rs23:["practical","reason"],
    // data interpretation sits in clinical reasoning
    cd21:["reason","comm"]
  }
};
