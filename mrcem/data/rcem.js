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
,
  // Official MRCEM OSCE blueprint (RCEM Regulations & Information Pack): 16 stations mapped to curriculum SLOs.
  slo: {1:"Complex stable patient",2:"Answer clinical questions",3:"Resuscitation",4:"Injured patient",5:"Paediatric emergencies",6:"Procedural skills",7:"Complex & challenging situations",8:"Lead the ED shift (not in the MRCEM blueprint)",9:"Supervise & teach"},
  blueprint: [[1,3],[2,2],[3,2],[4,2],[5,1],[6,2],[7,2],[9,2]],
  // primary SLO first
  stSlo: {st01:[4],st02:[4],st03:[1],st04:[1],st05:[4],st06:[4],st07:[6],st08:[6,4],st09:[6,5],st10:[3,6],st11:[6,4],st12:[9],st13:[9],st14:[8,7],
    st15:[3,6],st16:[6,1],st17:[3,6],st18:[6,1],st19:[1],st20:[1],st21:[1],st22:[5],st23:[3],st24:[1],st25:[9],st26:[9],st27:[1],st28:[1],st29:[5],st30:[8],
    st31:[2,9],st32:[2],st33:[2],st34:[7],st35:[7,5],st36:[7],st37:[7],st38:[3],st39:[3],st40:[5],st41:[5]}
};
