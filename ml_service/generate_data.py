import os
import csv
import random

def generate_waterlogging_data(output_path, num_records=850):
    zones_data = {
        "Central": {"elev": (44.0, 48.0), "drain": (0.25, 0.55), "flood_freq": (8, 22)},
        "East": {"elev": (47.0, 52.0), "drain": (0.35, 0.65), "flood_freq": (6, 18)},
        "West": {"elev": (50.0, 56.0), "drain": (0.50, 0.85), "flood_freq": (4, 14)},
        "North": {"elev": (52.0, 58.0), "drain": (0.45, 0.75), "flood_freq": (3, 12)},
        "South": {"elev": (43.0, 48.0), "drain": (0.20, 0.50), "flood_freq": (10, 25)},
        "New West": {"elev": (54.0, 62.0), "drain": (0.55, 0.85), "flood_freq": (2, 10)},
        "North West": {"elev": (53.0, 59.0), "drain": (0.45, 0.80), "flood_freq": (3, 11)}
    }
    
    records = []
    zone_names = list(zones_data.keys())
    
    for _ in range(num_records):
        z_name = random.choice(zone_names)
        props = zones_data[z_name]
        
        # Rainfall scenarios: dry, moderate showers, heavy monsoon, extreme cloudburst
        weather_pattern = random.choices(["dry", "moderate", "heavy", "extreme"], weights=[0.25, 0.35, 0.28, 0.12])[0]
        if weather_pattern == "dry":
            rf_24 = round(random.uniform(0.0, 15.0), 1)
            fc_6 = round(random.uniform(0.0, 8.0), 1)
            soil_sat = round(random.uniform(0.10, 0.35), 2)
        elif weather_pattern == "moderate":
            rf_24 = round(random.uniform(15.0, 55.0), 1)
            fc_6 = round(random.uniform(5.0, 25.0), 1)
            soil_sat = round(random.uniform(0.35, 0.65), 2)
        elif weather_pattern == "heavy":
            rf_24 = round(random.uniform(55.0, 120.0), 1)
            fc_6 = round(random.uniform(20.0, 55.0), 1)
            soil_sat = round(random.uniform(0.65, 0.88), 2)
        else: # extreme
            rf_24 = round(random.uniform(110.0, 230.0), 1)
            fc_6 = round(random.uniform(45.0, 95.0), 1)
            soil_sat = round(random.uniform(0.80, 0.98), 2)
            
        elev = round(random.uniform(props["elev"][0], props["elev"][1]), 1)
        drain = round(random.uniform(props["drain"][0], props["drain"][1]), 2)
        flood_freq = random.randint(props["flood_freq"][0], props["flood_freq"][1])
        
        # Calculate composite flood risk score (0 to 100)
        # Higher rainfall, forecast, soil sat, flood freq -> higher risk
        # Lower elevation, drainage index -> higher risk
        rf_term = (rf_24 / 200.0) * 35.0
        fc_term = (fc_6 / 90.0) * 20.0
        drain_term = (1.0 - drain) * 20.0
        elev_norm = max(0.0, min(1.0, (62.0 - elev) / 18.0))
        elev_term = elev_norm * 12.0
        sat_term = soil_sat * 10.0
        hist_term = (flood_freq / 25.0) * 8.0
        
        # Slight noise
        noise = random.uniform(-4.0, 4.0)
        risk_score = rf_term + fc_term + drain_term + elev_term + sat_term + hist_term + noise
        risk_score = max(0.0, min(100.0, risk_score))
        
        if risk_score < 28.0:
            risk_level = "LOW"
        elif risk_score < 55.0:
            risk_level = "MEDIUM"
        elif risk_score < 78.0:
            risk_level = "HIGH"
        else:
            risk_level = "CRITICAL"
            
        records.append({
            "zone_name": z_name,
            "rainfall_24h_mm": rf_24,
            "forecast_6h_mm": fc_6,
            "elevation_m": elev,
            "drainage_index": drain,
            "soil_saturation": soil_sat,
            "historical_flood_freq": flood_freq,
            "risk_level": risk_level
        })
        
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        fieldnames = [
            "zone_name", "rainfall_24h_mm", "forecast_6h_mm", "elevation_m",
            "drainage_index", "soil_saturation", "historical_flood_freq", "risk_level"
        ]
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)
    print(f"Generated {len(records)} waterlogging records at {output_path}")

def generate_complaints_data(output_path, num_records=800):
    categories = {
        "Water Drainage": {
            "titles": [
                "Waterlogging under railway underpass",
                "Severe rainwater flooding main street",
                "Drainage overflow causing foul smell",
                "Blocked storm drain chokage",
                "Street submerged in 2 feet knee-deep water",
                "Open manhole overflowing during rain",
                "Rainwater entering residential ground floor houses",
                "Gutter line choke up causing sewage backflow",
                "Stagnant water breeding mosquitoes on service road",
                "Sewage mixed with rainwater on pedestrian sidewalk"
            ],
            "descriptions": [
                "Water accumulated up to knee height near {location}. Commuters cannot cross.",
                "Drainage line completely choked up at {location}. Dirty gutter water is spilling onto the road.",
                "Heavy flooding observed near {location} after 2 hours of rainfall. Traffic stopped.",
                "Manhole cover overflowing violently near {location}, emitting hazardous gas and sewage.",
                "Water entering shops and basements in {location}. Immediate suction tanker required.",
                "Stormwater drain choked with plastic bags and debris near {location}.",
                "Continuous seepage and drainage leakage flooding front gates of societies in {location}."
            ],
            "p_weights": [0.05, 0.25, 0.45, 0.25] # LOW, MEDIUM, HIGH, CRITICAL
        },
        "Roads & Pavement": {
            "titles": [
                "Dangerous deep pothole on fast lane",
                "Broken asphalt and cave-in on highway",
                "Damaged speed breaker without reflective paint",
                "Footpath paving blocks missing and uneven",
                "Road caved in near construction site",
                "Uneven road resurfacing causing skidding",
                "Deep crater in middle of road after monsoon",
                "Loose gravel causing two-wheeler accidents",
                "Divider barrier broken and projecting onto road",
                "Sunken utility trench creating severe bumps"
            ],
            "descriptions": [
                "Large pothole measuring approx 3 feet wide near {location}. Multiple bikers slipped today.",
                "Road caved in creating a 4-foot sinkhole near {location}. Urgent barricading needed.",
                "Severe surface damage and exposed gravel on busy junction of {location}.",
                "Pedestrian pavement completely broken and hazardous for senior citizens near {location}.",
                "Unfinished road patch left open by utility contractor causing traffic jams near {location}.",
                "Speed breaker at {location} is excessively steep and unpainted, damaging cars."
            ],
            "p_weights": [0.10, 0.40, 0.35, 0.15]
        },
        "Garbage & Sanitation": {
            "titles": [
                "Overflowing open garbage dumpster on road",
                "Unattended trash pile attracting stray animals",
                "Dead animal carcass not removed",
                "Door-to-door garbage collection van missed for 4 days",
                "Illegal dumping of construction debris on footpath",
                "Foul smell from uncleaned public dustbin",
                "Litter scattered around vegetable market area",
                "Plastic waste dumped in open plot burning illegally",
                "Rotting organic waste creating health hazard",
                "Commercial waste dumping behind shopping complex"
            ],
            "descriptions": [
                "Massive garbage heap overflowing onto road near {location}. Cows and dogs scattering waste.",
                "Garbage van has not visited our street in {location} for over 4 consecutive days.",
                "Illegal dumping of cement debris and construction rubbles blocking sidewalk at {location}.",
                "Decaying carcass found near {location}, intolerable stench spreading across neighborhood.",
                "Open dustbin overflowing and unattended near {location}, spreading bacterial flies."
            ],
            "p_weights": [0.20, 0.45, 0.25, 0.10]
        },
        "Street Lighting": {
            "titles": [
                "Street lights not working for an entire week",
                "Flickering pole lights causing blinding glare",
                "Completely dark stretch posing security risk for women",
                "Exposed live electric wire hanging from light pole",
                "Sodium vapor lamp burnt out on main crossing",
                "Solar street lamp battery depleted and dead",
                "Light pole tilted and leaning dangerously",
                "Timer malfunction keeping streetlights on during daytime",
                "Dark pedestrian crossing near school area",
                "Underpass illumination completely out of service"
            ],
            "descriptions": [
                "Entire street from corner to junction at {location} has been pitch dark for 5 days.",
                "Exposed wiring dangling from street lamp pole near {location}. High risk of electrocution in rain.",
                "Dark road stretch near {location} has made it unsafe for evening pedestrians and women commuters.",
                "Streetlight pole knocked by truck at {location} and is leaning precariously over moving traffic.",
                "3 consecutive streetlamps are unlit near {location}, leading to frequent night collisions."
            ],
            "p_weights": [0.25, 0.45, 0.20, 0.10]
        },
        "Traffic & Encroachment": {
            "titles": [
                "Illegal hawkers blocking primary road lane",
                "Traffic signal red light cycle non-functional",
                "Unauthorized parking occupying double lanes",
                "Commercial hoardings obstructing traffic signal view",
                "Construction material dumped on BRTS corridor",
                "Unregistered auto-rickshaw stand causing gridlock",
                "Road divider cut illegally for unauthorized U-turns",
                "Heavy trucks parked illegally in residential sector",
                "Encroached pavement forcing pedestrians onto highway",
                "Broken traffic blinker at chaotic four-way intersection"
            ],
            "descriptions": [
                "Unauthorized roadside food stalls occupying half the carriageway near {location}.",
                "Traffic signal timing completely out of sync at {location}, causing 40-minute gridlocks.",
                "Shopkeepers have permanently placed display stalls onto the footpath near {location}.",
                "Commercial trucks parked in no-parking zone along {location}, blocking emergency ambulances.",
                "BRTS dedicated lane violated by private vehicles and barricades vandalized at {location}."
            ],
            "p_weights": [0.15, 0.45, 0.30, 0.10]
        }
    }
    
    locations = [
        "Mithakhali Six Roads, West Zone",
        "Maninagar Railway Crossing Underpass, South Zone",
        "SG Highway near ISKCON Flyover, New West Zone",
        "Helmet Cross Roads, Memnagar, North Zone",
        "C.G. Road near Stadium Circle, West Zone",
        "Relief Road near Kalupur Station, Central Zone",
        "Nikol Gam Road, East Zone",
        "Bapunagar Diamond Market, East Zone",
        "Vastrapur Lake Outer Circle, New West Zone",
        "Gota Overbridge Junction, North West Zone",
        "Sindhu Bhavan Road, Bodakdev, New West Zone",
        "Chandkheda BRTS Stop, North Zone",
        "Akhbarnagar Underpass, West Zone",
        "Danilimda Char Rasta, South Zone",
        "Paldi Mahalaxmi Cross Roads, West Zone",
        "Sola Civil Hospital Approach Road, North West Zone",
        "Naroda Patiya Cross Road, East Zone",
        "Khadia Gate, Central Zone",
        "Jamalpur Flower Market Road, Central Zone",
        "Science City Road, North West Zone"
    ]
    
    priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    records = []
    
    cat_keys = list(categories.keys())
    for _ in range(num_records):
        cat = random.choice(cat_keys)
        cat_info = categories[cat]
        title = random.choice(cat_info["titles"])
        loc = random.choice(locations)
        desc_template = random.choice(cat_info["descriptions"])
        desc = desc_template.format(location=loc)
        
        priority = random.choices(priorities, weights=cat_info["p_weights"])[0]
        
        # If title or desc mentions electrocution, collapse, sinkhole, 2 feet water, ambulance -> force HIGH or CRITICAL
        urgent_keywords = ["electrocution", "sinkhole", "hazardous", "ambulance", "caved in", "basement", "submerged"]
        combined_text = (title + " " + desc).lower()
        if any(k in combined_text for k in urgent_keywords):
            if priority in ["LOW", "MEDIUM"]:
                priority = "HIGH" if random.random() < 0.6 else "CRITICAL"
                
        records.append({
            "title": title,
            "description": desc,
            "category": cat,
            "priority": priority
        })
        
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        fieldnames = ["title", "description", "category", "priority"]
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)
    print(f"Generated {len(records)} complaints records at {output_path}")

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    waterlogging_path = os.path.join(base_dir, "data", "ahmedabad_waterlogging.csv")
    complaints_path = os.path.join(base_dir, "data", "ahmedabad_complaints_nlp.csv")
    generate_waterlogging_data(waterlogging_path, 850)
    generate_complaints_data(complaints_path, 800)

