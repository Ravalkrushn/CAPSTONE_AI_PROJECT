import mongoose from 'mongoose';

export const AHMEDABAD_ZONES_SEED = [
  {
    zone_id: 'ZONE_CENTRAL',
    name: 'Central',
    coordinates: { lat: 23.0225, lng: 72.5714 },
    elevation_m: 53.0,
    drainage_index: 0.65,
    population_density: 18500,
    current_risk: 'MEDIUM',
    wards: ['Jamalpur', 'Khadia', 'Shahpur', 'Dariyapur', 'Asarwa']
  },
  {
    zone_id: 'ZONE_EAST',
    name: 'East',
    coordinates: { lat: 23.0120, lng: 72.6350 },
    elevation_m: 48.0,
    drainage_index: 0.52,
    population_density: 16200,
    current_risk: 'HIGH',
    wards: ['Nikol', 'Viratnagar', 'Bapunagar', 'Gomtipur', 'Amraiwadi']
  },
  {
    zone_id: 'ZONE_WEST',
    name: 'West',
    coordinates: { lat: 23.0360, lng: 72.5600 },
    elevation_m: 55.5,
    drainage_index: 0.74,
    population_density: 12400,
    current_risk: 'LOW',
    wards: ['Navrangpura', 'Naranpura', 'Paldi', 'Vasna', 'Stadium']
  },
  {
    zone_id: 'ZONE_NORTH',
    name: 'North',
    coordinates: { lat: 23.0800, lng: 72.6000 },
    elevation_m: 50.2,
    drainage_index: 0.58,
    population_density: 14100,
    current_risk: 'MEDIUM',
    wards: ['Naroda', 'Saijpur', 'Kubernagar', 'Meghaninagar', 'Sardarnagar']
  },
  {
    zone_id: 'ZONE_SOUTH',
    name: 'South',
    coordinates: { lat: 22.9900, lng: 72.5900 },
    elevation_m: 45.0,
    drainage_index: 0.46,
    population_density: 15300,
    current_risk: 'CRITICAL',
    wards: ['Maninagar', 'Danilimda', 'Behrampura', 'Isanpur', 'Vatva']
  },
  {
    zone_id: 'ZONE_NEW_WEST',
    name: 'New West',
    coordinates: { lat: 23.0450, lng: 72.5100 },
    elevation_m: 58.0,
    drainage_index: 0.78,
    population_density: 9800,
    current_risk: 'LOW',
    wards: ['Bodakdev', 'Thaltej', 'Vastrapur', 'Satellite', 'Jodhpur']
  },
  {
    zone_id: 'ZONE_NORTH_WEST',
    name: 'North West',
    coordinates: { lat: 23.0850, lng: 72.5300 },
    elevation_m: 56.4,
    drainage_index: 0.68,
    population_density: 11000,
    current_risk: 'LOW',
    wards: ['Gota', 'Chandlodiya', 'Ghatlodiya', 'Sola', 'Memnagar']
  }
];

const zoneSchema = new mongoose.Schema(
  {
    zone_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    elevation_m: {
      type: Number,
      required: true
    },
    drainage_index: {
      type: Number,
      required: true,
      min: 0,
      max: 1
    },
    population_density: {
      type: Number,
      required: true
    },
    current_risk: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'LOW'
    },
    wards: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false
  }
);

export const Zone = mongoose.models.Zone || mongoose.model('Zone', zoneSchema);
export default Zone;
