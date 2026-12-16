/* Sample catalogue for the concept build. Replace with the client's real products. */
const BRAND = "DETECTA";
const PRODUCTS = [
  {id:"gt40", name:"GT-40 Handheld Multi-Gas Detector", cat:"handheld", price:24500, mrp:27900,
   tag:"4-gas", gases:["LEL","O2","H2S","CO"], range:"0-100% LEL / 0-30% O2 / 0-100 ppm",
   ip:"IP66", battery:"16 h", warranty:"2 years", stock:12, sku:"GT40-4G",
   blurb:"Four gases on one screen. Pumped or diffusion sampling, loud 95 dB alarm and a rubberised body that survives a drop onto concrete."},
  {id:"gt20", name:"GT-20 Single Gas Clip — H2S", cat:"handheld", price:8900, mrp:null,
   tag:"single gas", gases:["H2S"], range:"0-100 ppm", ip:"IP67", battery:"2 years", warranty:"1 year",
   stock:34, sku:"GT20-H2S",
   blurb:"Clip it on and forget it for two years. No charging, no calibration until the sensor expires."},
  {id:"fx300", name:"FX-300 Fixed Gas Transmitter", cat:"fixed", price:18200, mrp:null,
   tag:"fixed", gases:["LEL","CO","H2S"], range:"0-100% LEL", ip:"IP65", battery:"24 V DC", warranty:"2 years",
   stock:8, sku:"FX300-4-20",
   blurb:"Wall or duct mounted, 4-20 mA and Modbus out. Stainless housing for kitchens, boiler rooms and parking levels."},
  {id:"gt40x", name:"GT-40X Explosion-Proof Detector", cat:"fixed", price:31000, mrp:null,
   tag:"ATEX", gases:["LEL","O2"], range:"0-100% LEL", ip:"IP68", battery:"24 V DC", warranty:"3 years",
   stock:5, sku:"GT40X-EX",
   blurb:"Flameproof enclosure for Zone 1 areas. Certified for refineries, LPG yards and paint booths."},
  {id:"cal1", name:"CAL-1 Docking & Calibration Station", cat:"calibration", price:42000, mrp:48000,
   tag:"docking", gases:["—"], range:"—", ip:"IP54", battery:"mains", warranty:"2 years",
   stock:4, sku:"CAL1-8",
   blurb:"Eight bays. Bump test before every shift, records every result, prints a compliance log for your safety file."},
  {id:"pmp7", name:"PMP-7 Sampling Pump & Probe", cat:"accessory", price:6400, mrp:null,
   tag:"accessory", gases:["—"], range:"—", ip:"IP66", battery:"12 h", warranty:"1 year",
   stock:21, sku:"PMP7-KIT",
   blurb:"Reaches into manholes, tanks and ducts before anyone goes near them. Ten metres of hose included."},
  {id:"ctrl8", name:"CTRL-8 Multi-Channel Controller", cat:"fixed", price:36500, mrp:null,
   tag:"controller", gases:["—"], range:"8 channels", ip:"IP54", battery:"mains", warranty:"2 years",
   stock:6, sku:"CTRL8-8CH",
   blurb:"One panel for eight transmitters, with relay outputs to trip fans, sirens and shut-off valves."},
  {id:"lk2", name:"LK-2 Ultrasonic Leak Detector", cat:"handheld", price:15750, mrp:null,
   tag:"leak", gases:["compressed air","gas"], range:"20-100 kHz", ip:"IP54", battery:"10 h", warranty:"1 year",
   stock:9, sku:"LK2-US",
   blurb:"Finds leaks by sound, not by smell. Works on compressed air, LPG, nitrogen and vacuum lines."}
];
const CATS = [
  {key:"handheld", name:"Handheld detectors", note:"Clip-on and multi-gas"},
  {key:"fixed", name:"Fixed transmitters", note:"Wall, duct and ATEX"},
  {key:"calibration", name:"Calibration", note:"Docking and gas kits"},
  {key:"accessory", name:"Pumps & accessories", note:"Probes, hose, filters"}
];
