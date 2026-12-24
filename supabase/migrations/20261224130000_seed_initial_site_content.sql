update public.site_content
set content = $site_content$
{
  "lastUpdated": "2026-12-23",
  "adminConfig": {
    "feedbackEmail": "karuppukurichyivillage@gmail.com"
  },
  "announcement": "Daily bus timings, drinking water supply schedules, post office details, and village updates — all in one place.",
  "images": {
    "roadBoard": "images/road-board.png",
    "busStand": "images/bus-stand.png",
    "poovalurBusStand": "images/poovalur-bus-stand.jpg",
    "villageAddress": "images/village-address.jpg",
    "postOffice": "images/post-office.jpg"
  },
  "busStandNote": "Located right at the Karuppukurichi main road entrance. Daily town and mofussil buses stop here.",
  "busMapUrl": "https://www.google.com/maps/search/Karuppukurichi+Pudukkottai+Tamil+Nadu",
  "poovalurBusStandNote": "Located at Poovalur near Karuppukurichi. Daily town and mofussil buses stop here.",
  "poovalurBusMapUrl": "https://www.google.com/maps/search/Poovalur+Bus+Stop+Pudukkottai+Tamil+Nadu",
  "buses": [
    { "time": "06:15 AM", "route": "Karuppukurichi → Avudaiyarkovil", "type": "TNSTC Town Bus", "note": "Daily" },
    { "time": "07:30 AM", "route": "Karuppukurichi → Aranthangi", "type": "TNSTC Mofussil", "note": "Daily" },
    { "time": "09:15 AM", "route": "Karuppukurichi → Pudukkottai", "type": "TNSTC Express", "note": "Daily" },
    { "time": "05:45 PM", "route": "Aranthangi → Karuppukurichi", "type": "TNSTC Town Bus", "note": "Evening Return" }
  ],
  "poovalurBuses": [],
  "water": {
    "notice": "Drinking water supply two days once.",
    "slots": [
      { "title": "Morning Supply", "time": "Coming soon..", "area": "All Village Streets" },
      { "title": "Evening Supply", "time": "Coming soon..", "area": "All Village Streets" }
    ]
  },
  "location": {
    "village": "Karuppukurchi (Karuppukurichy)",
    "locationUrl": "https://maps.app.goo.gl/sTWtmA7jBWzcsrKC7?g_st=ac",
    "post": "Poovalur (Post)",
    "taluk": "Avudaiyarkovil (Taluk)",
    "district": "Pudukkottai District",
    "state": "Tamil Nadu, India"
  },
  "postOffice": {
    "name": "Poovalur Post Office",
    "locationUrl": "https://maps.app.goo.gl/ceioXitpd8z1x9aQA?g_st=ac",
    "serving": "Poovalur",
    "hours": "09:00 AM – 06:00 PM (Mon – Sat)"
  },
  "highlights": [
    {
      "title": "Road Board Landmark",
      "desc": "Green highway board marks the entrance to Karuppukurichi along the main road."
    },
    {
      "title": "Agriculture & Greenery",
      "desc": "Surrounded by open farmlands, palm trees, and peaceful rural roads."
    },
    {
      "title": "Main Road Connectivity",
      "desc": "Direct bus stand access connecting Manamelkudi, Avudaiyarkovil, and Aranthangi."
    }
  ],
  "sos": [
    { "label": "National Emergency", "number": "112" },
    { "label": "Ambulance", "number": "108" },
    { "label": "Police", "number": "100" },
    { "label": "Fire & Rescue", "number": "101" }
  ],
  "events": [],
  "villageImages": [],
  "villageVideos": [],
  "news": [],
  "services": []
} $site_content$::jsonb
where id = 'site'
  and content = '{}'::jsonb;
